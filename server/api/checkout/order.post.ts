type Body = {
  items?: { productId: string; quantity: number }[]
  customer?: Partial<CheckoutCustomer>
  address?: Partial<CheckoutAddress>
}
type DbProduct = {
  id: string; slug: string; name: string; image: string | null; price: number; stock: number
  sku?: string; hsn_code?: string | null; gst_rate?: number
}

/**
 * Step 1 of checkout. Open to guests: no sign-in needed.
 * Prices come from the database, never from the browser, so a tampered
 * request can't change what the customer pays.
 */
export default defineEventHandler(async event => {
  const body = await readBody<Body>(event)
  const customer = body.customer ?? {}
  const address = body.address ?? {}

  const errors = checkoutErrors(customer, address)
  if (Object.keys(errors).length) throw createError({ statusCode: 400, statusMessage: Object.values(errors)[0], data: { errors } })

  const wanted = (body.items ?? []).filter(i => i && typeof i.productId === 'string' && Number.isInteger(i.quantity) && i.quantity > 0)
  if (!wanted.length) throw createError({ statusCode: 400, statusMessage: 'Your bag is empty.' })
  if (wanted.some(i => i.quantity > 20)) throw createError({ statusCode: 400, statusMessage: 'You can order up to 20 of each item.' })
  const ids = wanted.map(i => i.productId)
  if (!ids.every(id => /^[0-9a-f-]{36}$/i.test(id))) throw createError({ statusCode: 400, statusMessage: 'Unknown product in bag.' })

  const rows = await sbFetch<DbProduct[]>(`products?id=in.(${ids.join(',')})&select=*`)
  const items: OrderLine[] = []
  for (const w of wanted) {
    const p = rows.find(r => r.id === w.productId)
    if (!p) throw createError({ statusCode: 409, statusMessage: 'An item in your bag is no longer available.' })
    if (p.stock < w.quantity) throw createError({ statusCode: 409, statusMessage: `Only ${p.stock} left of ${p.name}.` })
    items.push({
      productId: p.id, slug: p.slug, name: p.name, image: p.image,
      sku: p.sku ?? null, hsn_code: p.hsn_code ?? null, gst_rate: p.gst_rate ?? null,
      price: Number(p.price), quantity: w.quantity
    })
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = shippingFor(subtotal)
  const amount = subtotal + shipping
  const number = newOrderNumber()
  const mode = razorpayMode()

  let rzp: { id: string }
  try {
    rzp = await createRazorpayOrder(toPaise(amount), number)
  } catch (error: any) {
    console.error('Razorpay order failed', error?.data ?? error)
    throw createError({ statusCode: 502, statusMessage: 'Payment gateway is unavailable. Please try again.' })
  }

  saveOrder({
    number, status: 'pending', mode, createdAt: new Date().toISOString(),
    customer: { name: customer.name!.trim(), email: customer.email!.trim().toLowerCase(), phone: customer.phone!.replace(/\D/g, '').slice(-10) },
    address: { line1: address.line1!.trim(), line2: address.line2?.trim() || undefined, city: address.city!.trim(), state: address.state!, pincode: address.pincode!.trim() },
    items, subtotal, shipping, amount, currency: 'INR', razorpayOrderId: rzp.id
  })

  return {
    number,
    mode,
    keyId: mode === 'live' ? useRuntimeConfig().public.razorpayKeyId : null,
    razorpayOrderId: rzp.id,
    amount: toPaise(amount),
    currency: 'INR'
  }
})
