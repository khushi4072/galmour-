import { createSession, createUser, findUserByEmail } from '../../utils/dummyStore'
import { SESSION_COOKIE } from '../../utils/auth'

export default defineEventHandler(async event => {
  const body = await readBody<{ email?: string; password?: string; fullName?: string }>(event)
  const email = body.email?.trim().toLowerCase()
  const password = body.password || ''
  const fullName = body.fullName?.trim()

  if (!email || !password || !fullName) {
    throw createError({ statusCode: 400, statusMessage: 'Name, email and password are required.' })
  }
  if (password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'Password must be at least 6 characters.' })
  }
  if (findUserByEmail(email)) {
    throw createError({ statusCode: 409, statusMessage: 'An account with this email already exists.' })
  }

  const user = createUser(email, password, fullName)
  setCookie(event, SESSION_COOKIE, createSession(user.id), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/'
  })

  return { id: user.id, email: user.email, fullName: user.fullName }
})
