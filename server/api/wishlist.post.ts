import { requireSessionUser } from '../utils/auth'
import { addWishlistItem } from '../utils/dummyStore'

export default defineEventHandler(async event => {
  const user = requireSessionUser(event)
  const body = await readBody<{ productId?: string }>(event)
  if (!body.productId) {
    throw createError({ statusCode: 400, statusMessage: 'Product id is required.' })
  }
  return addWishlistItem(user.id, body.productId)
})
