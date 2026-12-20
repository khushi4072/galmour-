
// Catalogue responses are cached for 60 s (guide §10): admin edits show up within a minute.
export default defineCachedEventHandler(
  () => sbFetch<unknown[]>('products?select=*,categories(slug,name)&order=created_at.asc,name.asc'),
  { maxAge: 60, name: 'sb-products' }
)
