import { requireSessionUser } from '../utils/auth'
import { getCart } from '../utils/dummyStore'

export default defineEventHandler(event => {
  const user = requireSessionUser(event)
  return getCart(user.id)
})
