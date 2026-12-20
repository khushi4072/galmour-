import { requireSessionUser } from '../utils/auth'
import { removeWishlistItem } from '../utils/dummyStore'

export default defineEventHandler(event => {
  const user = requireSessionUser(event)
  const productId = getQuery(event).productId
  if (typeof productId !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Product id is required.' })
  }
  return removeWishlistItem(user.id, productId)
})
