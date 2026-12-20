/** Order confirmation. The number is random (10 hex chars), so it works as the link's key. */
export default defineEventHandler(event => {
  const order = getOrder(getRouterParam(event, 'number') ?? '')
  if (!order) throw createError({ statusCode: 404, statusMessage: 'Order not found.' })
  const { razorpayOrderId, syncError, dbId, ...safe } = order
  return safe
})
