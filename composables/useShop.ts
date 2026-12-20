export const useShop = () => {
  const { user } = useAuth()
  const bag = useState<Record<string, number>>('bag', () => ({}))
  const wishlistIds = useState<string[]>('wishlist', () => [])
  const currency = useState('currency', () => 'INR')
  const wishlist = computed(() => new Set(wishlistIds.value))

  const loadData = async () => {
    if (user.value) {
      const [cartData, wishData] = await Promise.all([
        $fetch<Record<string, number>>('/api/cart'),
        $fetch<string[]>('/api/wishlist')
      ])
      bag.value = cartData
      wishlistIds.value = wishData
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem('gg_data') || '{}')
        if (saved.bag) bag.value = saved.bag
        if (Array.isArray(saved.wishlist)) wishlistIds.value = saved.wishlist
      } catch (error) {
        console.error('Could not read saved shop data.', error)
      }
    }
  }

  const saveData = () => {
    if (!user.value) {
      localStorage.setItem('gg_data', JSON.stringify({
        bag: bag.value,
        wishlist: wishlistIds.value
      }))
    }
  }

  const addToBag = async (productId: string, qty: number = 1) => {
    const nextQuantity = (bag.value[productId] || 0) + qty
    bag.value = { ...bag.value, [productId]: nextQuantity }
    if (user.value) {
      try {
        await $fetch('/api/cart', {
          method: 'POST',
          body: { productId, quantity: nextQuantity }
        })
      } catch (error) {
        console.error('Could not save cart item.', error)
      }
    }
    saveData()
  }

  const removeFromBag = async (productId: string) => {
    const nextBag = { ...bag.value }
    delete nextBag[productId]
    bag.value = nextBag
    if (user.value) {
      try {
        await $fetch(`/api/cart?productId=${encodeURIComponent(productId)}`, {
          method: 'DELETE'
        })
      } catch (error) {
        console.error('Could not remove cart item.', error)
      }
    }
    saveData()
  }

  const updateBagQty = async (productId: string, qty: number) => {
    if (qty <= 0) {
      await removeFromBag(productId)
    } else {
      bag.value = { ...bag.value, [productId]: qty }
      if (user.value) {
        try {
          await $fetch('/api/cart', {
            method: 'POST',
            body: { productId, quantity: qty }
          })
        } catch (error) {
          console.error('Could not update cart item.', error)
        }
      }
      saveData()
    }
  }

  const toggleWishlist = async (productId: string) => {
    const wasWishlisted = wishlistIds.value.includes(productId)
    wishlistIds.value = wasWishlisted
      ? wishlistIds.value.filter(id => id !== productId)
      : [...wishlistIds.value, productId]

    if (user.value) {
      try {
        if (wasWishlisted) {
          await $fetch(`/api/wishlist?productId=${encodeURIComponent(productId)}`, {
            method: 'DELETE'
          })
        } else {
          await $fetch('/api/wishlist', {
            method: 'POST',
            body: { productId }
          })
        }
      } catch (error) {
        console.error('Could not update wishlist.', error)
      }
    }
    saveData()
  }

  const bagCount = computed(() =>
    Object.values(bag.value).reduce((total, quantity) => total + quantity, 0)
  )
  const wishlistCount = computed(() => wishlistIds.value.length)

  return {
    bag,
    wishlist,
    currency,
    loadData,
    addToBag,
    removeFromBag,
    updateBagQty,
    toggleWishlist,
    bagCount,
    wishlistCount
  }
}
