
/** One product by slug. PostgREST answers 406 when nothing matches: that's our 404. */
export default defineEventHandler(async event => {
  const slug = getRouterParam(event, 'id') ?? ''
  try {
    return await sbFetch<unknown>(
      `products?slug=eq.${encodeURIComponent(slug)}&select=*,categories(slug,name)`,
      { headers: { Accept: 'application/vnd.pgrst.object+json' } }
    )
  } catch (error: any) {
    if (error?.statusCode === 406) throw createError({ statusCode: 404, statusMessage: 'Product not found.' })
    throw error
  }
})
