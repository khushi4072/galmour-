import { requireSessionUser } from '../utils/auth'
import { getWishlist } from '../utils/dummyStore'

export default defineEventHandler(event => {
  const user = requireSessionUser(event)
  return getWishlist(user.id)
})
