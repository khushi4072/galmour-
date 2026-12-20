import type { H3Event } from 'h3'
import {
  findUserById,
  getUserIdFromSession,
  toPublicUser
} from './dummyStore'

export const SESSION_COOKIE = 'gg_session'

export const getSessionUser = (event: H3Event) => {
  const token = getCookie(event, SESSION_COOKIE)
  const userId = getUserIdFromSession(token)
  if (!userId) return null

  const user = findUserById(userId)
  return user ? toPublicUser(user) : null
}

export const requireSessionUser = (event: H3Event) => {
  const user = getSessionUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Please sign in first.' })
  }
  return user
}
