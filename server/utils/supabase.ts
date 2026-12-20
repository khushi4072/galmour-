/**
 * Thin wrapper around the Supabase REST API (PostgREST).
 * See the "Product Data API: frontend guide": every table is a REST endpoint,
 * the publishable key only returns live (`status = 'active'`) products.
 */
export const sbFetch = <T>(path: string, init: { headers?: Record<string, string> } = {}) => {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig()
  return $fetch<T>(`${supabaseUrl}/rest/v1/${path}`, {
    headers: { apikey: supabaseKey, ...init.headers }
  })
}
