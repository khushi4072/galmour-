import { clearCart } from '../../utils/dummyStore'

type Body = { number?: string; razorpay_order_id?: string; razorpay_payment_id?: string; razorpay_signature?: string }

/** Step 2: confirm the payment. Live mode checks Razorpay's signature; demo mode accepts the simulator. */
export default defineEventHandler(async event => {
  const b = await readBody<Body>(event)
  const order = b.number ? getOrder(b.number) : undefined
  if (!order) throw createError({ statusCode: 404, statusMessage: 'Order not found.' })
  if (order.status === 'paid') return { number: order.number, status: order.status }
  if (b.razorpay_order_id !== order.razorpayOrderId || !b.razorpay_payment_id) {
    throw createError({ statusCode: 400, statusMessage: 'Payment does not match this order.' })
  }

  const ok = order.mode === 'live'
    ? verifyRazorpaySignature(order.razorpayOrderId, b.razorpay_payment_id, b.razorpay_signature ?? '')
    : razorpayMode() === 'demo' && b.razorpay_payment_id.startsWith('pay_demo_')
  if (!ok) {
    order.status = 'failed'
    throw createError({ statusCode: 400, statusMessage: 'Payment could not be verified.' })
  }

  order.status = 'paid'
  order.paidAt = new Date().toISOString()
  order.razorpayPaymentId = b.razorpay_payment_id

  const user = getSessionUser(event)
  if (user) clearCart(user.id)

  // Hand the paid order to the admin portal. The customer has paid, so a sync
  // problem is logged for follow-up but never shown to them as a failed order.
  if (hasSupabaseSecret()) {
    try {
      const row = await saveOrderToSupabase(order)
      order.dbId = row.id
      order.dbNumber = row.number
    } catch (error: any) {
      order.syncError = error?.data?.message ?? error?.message ?? String(error)
      console.error(`[checkout] Paid order ${order.number} (payment ${order.razorpayPaymentId}) was NOT saved to Supabase:`, error?.data ?? error)
    }
  } else {
    console.warn(`[checkout] Order ${order.number} is kept in server memory only: set NUXT_SUPABASE_SECRET_KEY in .env to send orders to the admin portal.`)
  }
  return { number: order.number, status: order.status }
})
