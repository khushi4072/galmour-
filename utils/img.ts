/**
 * Image helpers. Photos are free Unsplash images used as placeholders until
 * real product photography exists. Swap the IDs here (or the `image` field in
 * server/utils/dummyData.ts) to change any picture on the site.
 */

/**
 * Build a sized, cropped, auto-format (WebP/AVIF) image URL.
 * Accepts a bare Unsplash photo id, a full Unsplash URL (as the product API returns),
 * or any other URL (e.g. Supabase Storage), which is used as it is.
 */
export const img = (src: string | null | undefined, w = 800, h?: number) => {
  if (!src) return ''
  const sizing = `auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=80`
  if (!/^https?:\/\//.test(src)) return `https://images.unsplash.com/photo-${src}?${sizing}`
  if (src.includes('images.pexels.com')) return `${src.split('?')[0]}?auto=compress&cs=tinysrgb${h ? '&fit=crop' : ''}&w=${w}${h ? `&h=${h}` : ''}`
  if (!src.includes('images.unsplash.com')) return src
  return `${src.split('?')[0]}?${sizing}`
}

/** Responsive srcset so phones download small files and retina screens get sharp ones. */
export const srcset = (id: string | null | undefined, ratio?: number, widths = [400, 700, 1000, 1400]) =>
  widths.map(w => `${img(id, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`).join(', ')

/** Editorial photography used around the site. */
export const photos = {
  // free Pexels photo: pexels.com/photo/5217926 (the hero film in public/videos is pexels.com/video/9474154, trimmed and tinted)
  creamHands: 'https://images.pexels.com/photos/5217926/pexels-photo-5217926.jpeg',
  heroSkincare: '1616394584738-fc6e612e71b9',
  heroMakeup: '1616683693504-3ea7e9ad6fec',
  heroFragrance: '1615634260167-c8cdede054de',
  catSkincare: '1570172619644-dfd03ed5d881',
  catMakeup: '1596462502278-27bfdc403348',
  catFragrance: '1631730359585-38a4935cbec4',
  catHaircare: '1522337360788-8b13dee7a37e',
  altSkincare: '1620916297397-a4a5402a3c6c',
  altMakeup: '1487412947147-5cebf100ffc2',
  altFragrance: '1615634260167-c8cdede054de',
  altHaircare: '1560869713-7d0a29430803',
  ingRose: '1518895949257-7621c3c786d7',
  ingNeroli: '1611080626919-7cf5a9dbab5b',
  ingRice: '1586201375761-83865001e31c',
  ingArgan: '1608571423902-eed4a5ad8108',
  ritual: '1600428877878-1a0fd85beda8',
  offer: '1583209814683-c023dd293cc6',
  auth: '1616683693504-3ea7e9ad6fec',
  gallery1: '1596755389378-c31d21fd1273',
  gallery2: '1643185539104-3622eb1f0ff6',
  gallery3: '1519699047748-de8e457a634e',
  gallery4: '1590439471364-192aa70c0b53',
  gallery5: '1505944270255-72b8c68c6a70',
  gallery6: '1544161515-4ab6ce6db874',
} as const
