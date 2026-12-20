import { requireSessionUser } from '../utils/auth'
import { setCartQuantity } from '../utils/dummyStore'

export default defineEventHandler(async event => {
  const user = requireSessionUser(event)
  const body = await readBody<{ productId?: string; quantity?: number }>(event)
  const quantity = Number(body.quantity)
  if (!body.productId || !Number.isFinite(quantity) || quantity < 1) {
    throw createError({ statusCode: 400, statusMessage: 'A valid product and quantity are required.' })
  }
  return setCartQuantity(user.id, body.productId, quantity)
})
