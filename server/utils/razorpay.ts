import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

/**
 * Razorpay in two modes:
 * - live: NUXT_PUBLIC_RAZORPAY_KEY_ID + NUXT_RAZORPAY_KEY_SECRET are set. Orders are created
 *   with Razorpay's Orders API and payments are verified by signature.
 * - demo: no keys yet. Order ids are generated locally and the storefront shows a
 *   simulated payment sheet, so the whole flow can be tried end to end.
 */
export const razorpayMode = (): 'live' | 'demo' => {
  const { razorpayKeySecret, public: { razorpayKeyId } } = useRuntimeConfig()
  return razorpayKeyId && razorpayKeySecret ? 'live' : 'demo'
}

export const createRazorpayOrder = async (amountPaise: number, receipt: string) => {
  if (razorpayMode() === 'demo') return { id: `order_demo_${randomBytes(7).toString('hex')}` }
  const { razorpayKeySecret, public: { razorpayKeyId } } = useRuntimeConfig()
  return $fetch<{ id: string }>('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64')}` },
    body: { amount: amountPaise, currency: 'INR', receipt }
  })
}

/** Razorpay signs `order_id|payment_id` with your key secret (HMAC-SHA256). */
export const verifyRazorpaySignature = (orderId: string, paymentId: string, signature: string) => {
  const { razorpayKeySecret } = useRuntimeConfig()
  const expected = createHmac('sha256', razorpayKeySecret).update(`${orderId}|${paymentId}`).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(signature || '')
  return a.length === b.length && timingSafeEqual(a, b)
}
