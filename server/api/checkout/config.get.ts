/** Tells the storefront which payment mode is active and the public key id. Never the secret. */
export default defineEventHandler(() => ({
  mode: razorpayMode(),
  keyId: razorpayMode() === 'live' ? useRuntimeConfig().public.razorpayKeyId : null
}))
