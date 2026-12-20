
export default defineCachedEventHandler(
  () => sbFetch<unknown[]>('categories?select=id,slug,name,description,image&order=sort_order'),
  { maxAge: 60, name: 'sb-categories' }
)
