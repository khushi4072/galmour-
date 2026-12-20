import { randomBytes } from 'node:crypto'

/**
 * In-memory order store, like the cart and wishlist in dummyStore.ts.
 * Orders are lost when the server restarts: swap this for the Supabase
 * `orders` / `order_items` tables (with the secret key, server-side) when going live.
 */
const orders = new Map<string, Order>()

export const newOrderNumber = () => `GG-${randomBytes(5).toString('hex').toUpperCase()}`
export const saveOrder = (order: Order) => { orders.set(order.number, order); return order }
export const getOrder = (number: string) => orders.get(number)
