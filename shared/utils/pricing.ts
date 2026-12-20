/** Pricing rules shared by the storefront and the server (auto-imported in both). */
export const FREE_SHIPPING_AT = 2999
export const SHIPPING_FEE = 199
export const shippingFor = (subtotal: number) => (subtotal > 0 && subtotal < FREE_SHIPPING_AT ? SHIPPING_FEE : 0)
/** Razorpay takes amounts in the smallest unit (paise). */
export const toPaise = (rupees: number) => Math.round(rupees * 100)

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
] as const

export type CheckoutCustomer = { name: string; email: string; phone: string }
export type CheckoutAddress = { line1: string; line2?: string; city: string; state: string; pincode: string }
export type OrderLine = {
  productId: string; slug: string; name: string; image: string | null
  sku: string | null; hsn_code: string | null; gst_rate: number | null
  price: number; quantity: number
}
export type Order = {
  number: string
  status: 'pending' | 'paid' | 'failed'
  mode: 'live' | 'demo'
  createdAt: string
  paidAt?: string
  customer: CheckoutCustomer
  address: CheckoutAddress
  items: OrderLine[]
  subtotal: number
  shipping: number
  amount: number
  currency: 'INR'
  razorpayOrderId: string
  razorpayPaymentId?: string
  /** Set once the order is saved in Supabase (what the admin portal shows as #number). */
  dbId?: string
  dbNumber?: number
  syncError?: string
}

/** Field checks used by the form (live feedback) and the server (the real gate). */
export const checkoutErrors = (c: Partial<CheckoutCustomer>, a: Partial<CheckoutAddress>) => {
  const e: Record<string, string> = {}
  if (!c.name || c.name.trim().length < 2) e.name = 'Please enter your full name.'
  if (!c.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) e.email = 'Please enter a valid email.'
  if (!c.phone || !/^[6-9]\d{9}$/.test(c.phone.replace(/\D/g, '').slice(-10))) e.phone = 'Enter a 10-digit Indian mobile number.'
  if (!a.line1 || a.line1.trim().length < 4) e.line1 = 'Please enter your house and street.'
  if (!a.city || a.city.trim().length < 2) e.city = 'Please enter your city.'
  if (!a.state || !(INDIAN_STATES as readonly string[]).includes(a.state)) e.state = 'Please choose your state.'
  if (!a.pincode || !/^[1-9]\d{5}$/.test(a.pincode.trim())) e.pincode = 'Enter a 6-digit PIN code.'
  return e
}
