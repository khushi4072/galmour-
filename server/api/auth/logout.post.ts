import { deleteSession } from '../../utils/dummyStore'
import { SESSION_COOKIE } from '../../utils/auth'

export default defineEventHandler(event => {
  deleteSession(getCookie(event, SESSION_COOKIE))
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
  return { ok: true }
})
