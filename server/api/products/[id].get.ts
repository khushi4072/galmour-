import { products } from '../../utils/dummyData'

export default defineEventHandler(event => {
  const id = getRouterParam(event, 'id')
  const product = products.find(item => item.id === id)
  if (!product) {
    throw createError({ statusCode: 404, statusMessage: 'Product not found.' })
  }
  return product
})
