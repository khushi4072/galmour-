/**
 * Server-only Supabase access with the SECRET key (bypasses RLS).
 * Used to write paid orders into the same tables the admin portal reads.
 * Never import this into app code: the key must not reach the browser.
 */
export const hasSupabaseSecret = () => !!useRuntimeConfig().supabaseSecretKey

const call = <T>(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}) => {
  const { supabaseSecretKey, public: { supabaseUrl } } = useRuntimeConfig()
  return $fetch<T>(`${supabaseUrl}${path}`, {
    method: (init.method ?? 'GET') as any,
    body: init.body as any,
    headers: {
      apikey: supabaseSecretKey,
      ...(init.prefer ? { Prefer: init.prefer } : {})
    }
  })
}
const rest = <T>(path: string, init?: Parameters<typeof call>[1]) => call<T>(`/rest/v1/${path}`, init)

/**
 * Orders in the admin schema belong to a customer account (orders.user_id is required).
 * A guest is matched to an existing profile by email, or gets a new confirmed account
 * (the database trigger then creates their profile). They can sign in later with that email.
 */
export const findOrCreateCustomer = async (c: CheckoutCustomer) => {
  const email = c.email.toLowerCase()
  const found = await rest<{ id: string; phone: string | null }[]>(`profiles?email=eq.${encodeURIComponent(email)}&select=id,phone&limit=1`)
  let id = found[0]?.id
  if (!id) {
    const user = await call<{ id: string }>('/auth/v1/admin/users', {
      method: 'POST',
      body: { email, email_confirm: true, user_metadata: { full_name: c.name } }
    })
    id = user.id
  }
  if (!found[0]?.phone) {
    await rest(`profiles?id=eq.${id}`, { method: 'PATCH', body: { phone: c.phone, ...(found[0] ? {} : { full_name: c.name }) } })
  }
  return id
}

/** Write a paid order: orders + order_items + payments, then take the items out of stock. */
export const saveOrderToSupabase = async (o: Order) => {
  const userId = await findOrCreateCustomer(o.customer)

  const [row] = await rest<{ id: string; number: number }[]>('orders?select=id,number', {
    method: 'POST',
    prefer: 'return=representation',
    body: {
      user_id: userId,
      subtotal: o.subtotal,
      discount: 0,
      shipping: o.shipping,
      amount: o.amount,
      status: 'pending', // new order: the admin accepts it and starts packing
      payment_method: o.mode === 'live' ? 'razorpay' : 'razorpay_demo',
      payment_reference: o.razorpayPaymentId,
      shipping_address: { name: o.customer.name, phone: o.customer.phone, ...o.address }
    }
  })
  if (!row) throw new Error('Supabase did not return the new order')

  await rest('order_items', {
    method: 'POST',
    body: o.items.map(i => ({
      order_id: row.id, product_id: i.productId, name: i.name, image: i.image,
      price: i.price, quantity: i.quantity, sku: i.sku, hsn_code: i.hsn_code, gst_rate: i.gst_rate
    }))
  })

  await rest('payments', {
    method: 'POST',
    body: {
      order_id: row.id, user_id: userId, amount: o.amount, status: 'succeeded',
      method: o.mode === 'live' ? 'razorpay' : 'razorpay_demo', provider_reference: o.razorpayPaymentId
    }
  })

  // Not atomic: fine for a small shop. For high traffic, move this into a database function.
  for (const i of o.items) {
    const [p] = await rest<{ stock: number }[]>(`products?id=eq.${i.productId}&select=stock`)
    if (p) await rest(`products?id=eq.${i.productId}`, { method: 'PATCH', body: { stock: Math.max(0, p.stock - i.quantity) } })
  }

  return row
}
