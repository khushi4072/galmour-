/** Product as returned by the Supabase products API (see the Product Data API guide §5). */
export type Product = {
  id: string
  slug: string
  /** Optional until the SKU/GST migration is applied to the database. */
  sku?: string
  hsn_code?: string | null
  gst_rate?: number
  barcode?: string | null
  weight_grams?: number | null
  name: string
  description: string | null
  /** Selling price in ₹, GST inclusive. */
  price: number
  price_was: number | null
  stock: number
  category_id: string | null
  origin: string | null
  rating: number
  shape: 'drop' | 'jar' | 'tube' | 'perf' | 'lip' | null
  color: string | null
  /** Full image URL (Supabase Storage or Unsplash). */
  image: string | null
  gallery: string[]
  featured: boolean
  status: 'active'
  created_at: string
  updated_at: string
  categories?: { slug: string; name: string } | null
}
export type Category = { id: string; slug: string; name: string; description: string | null; image: string | null }

/**
 * One cached request for the whole catalogue. Every page calls this; Nuxt
 * de-duplicates by key, so the data is fetched once on the server and reused.
 */
export const useCatalog = async () => {
  // Start both requests before awaiting: Nuxt loses its context after the
  // first `await`, so a second sequential useFetch would throw.
  const productsReq = useFetch<Product[]>('/api/products', {
    key: 'catalog-products',
    default: () => []
  })
  const categoriesReq = useFetch<Category[]>('/api/categories', {
    key: 'catalog-categories',
    default: () => []
  })
  const [{ data: products }, { data: categories }] = await Promise.all([productsReq, categoriesReq])

  /** Database id (uuid): used for the bag and wishlist. */
  const byId = (id: string) => products.value.find(p => p.id === id)
  /** URL id: /products/<slug>. */
  const bySlug = (slug: string) => products.value.find(p => p.slug === slug)
  /** Category name from its slug (the `?category=` query uses slugs). */
  const categoryName = (slug: string) => categories.value.find(c => c.slug === slug)?.name ?? ''

  return { products, categories, byId, bySlug, categoryName }
}

export const discountOf = (p: Pick<Product, 'price' | 'price_was'>) =>
  p.price_was && p.price_was > p.price ? Math.round(100 - (p.price / p.price_was) * 100) : 0

/** Split a GST-inclusive price (guide §2). Round only for display. */
export const gstOf = (p: Pick<Product, 'price' | 'gst_rate'>) => {
  const taxable = p.price / (1 + (p.gst_rate ?? 0) / 100)
  return { taxable, gst: p.price - taxable }
}
