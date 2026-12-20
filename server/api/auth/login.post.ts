import { createSession, findUserByEmail } from '../../utils/dummyStore'
import { SESSION_COOKIE } from '../../utils/auth'

export default defineEventHandler(async event => {
  const body = await readBody<{ email?: string; password?: string }>(event)
  const email = body.email?.trim().toLowerCase()
  const password = body.password || ''
  const user = email ? findUserByEmail(email) : undefined

  if (!user || user.password !== password) {
    throw createError({ statusCode: 401, statusMessage: 'Email or password is incorrect.' })
  }

  setCookie(event, SESSION_COOKIE, createSession(user.id), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/'
  })

  return { id: user.id, email: user.email, fullName: user.fullName }
})
