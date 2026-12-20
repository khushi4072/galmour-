import { randomUUID } from 'node:crypto'

export type DummyUser = {
  id: string
  email: string
  fullName: string
  password: string
}

export type PublicUser = {
  id: string
  email: string
  fullName: string
}

const users: DummyUser[] = [
  {
    id: 'demo-user',
    email: 'demo@glamour.test',
    fullName: 'Demo User',
    password: 'demo123'
  }
]

const sessions = new Map<string, string>()
const carts = new Map<string, Record<string, number>>()
const wishlists = new Map<string, Set<string>>()

export const toPublicUser = (user: DummyUser): PublicUser => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName
})

export const findUserByEmail = (email: string) =>
  users.find(user => user.email.toLowerCase() === email.toLowerCase())

export const findUserById = (id: string) =>
  users.find(user => user.id === id)

export const createUser = (email: string, password: string, fullName: string) => {
  const user: DummyUser = {
    id: randomUUID(),
    email: email.toLowerCase(),
    password,
    fullName
  }
  users.push(user)
  return user
}

export const createSession = (userId: string) => {
  const token = randomUUID()
  sessions.set(token, userId)
  return token
}

export const getUserIdFromSession = (token?: string) =>
  token ? sessions.get(token) : undefined

export const deleteSession = (token?: string) => {
  if (token) sessions.delete(token)
}

export const getCart = (userId: string) => carts.get(userId) || {}

export const setCartQuantity = (userId: string, productId: string, quantity: number) => {
  const cart = { ...(carts.get(userId) || {}) }
  cart[productId] = quantity
  carts.set(userId, cart)
  return cart
}

export const clearCart = (userId: string) => { carts.set(userId, {}) }

export const removeCartItem = (userId: string, productId: string) => {
  const cart = { ...(carts.get(userId) || {}) }
  delete cart[productId]
  carts.set(userId, cart)
  return cart
}

export const getWishlist = (userId: string) =>
  Array.from(wishlists.get(userId) || [])

export const addWishlistItem = (userId: string, productId: string) => {
  const wishlist = new Set(wishlists.get(userId) || [])
  wishlist.add(productId)
  wishlists.set(userId, wishlist)
  return Array.from(wishlist)
}

export const removeWishlistItem = (userId: string, productId: string) => {
  const wishlist = new Set(wishlists.get(userId) || [])
  wishlist.delete(productId)
  wishlists.set(userId, wishlist)
  return Array.from(wishlist)
}
