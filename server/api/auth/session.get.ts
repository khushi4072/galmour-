import { getSessionUser } from '../../utils/auth'

export default defineEventHandler(event => getSessionUser(event))
