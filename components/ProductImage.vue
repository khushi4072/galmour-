<template>
  <img
    :src="img(id, width, ratio ? Math.round(width * ratio) : undefined)"
    :srcset="srcset(id, ratio)"
    :sizes="sizes"
    :alt="alt"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : undefined"
    decoding="async"
    class="photo"
    :class="state"
    @load="state = 'loaded'"
  />
</template>

<script setup lang="ts">
/**
 * One component for every photo on the site:
 * - srcset + sizes: the browser picks the smallest file that looks sharp
 * - lazy loading below the fold, eager + high priority for the hero
 * - a soft fade-in once the image has actually loaded (no pop-in)
 */
withDefaults(defineProps<{
  id: string | null
  alt: string
  ratio?: number // height / width, e.g. 1.25 for a 4:5 portrait crop
  width?: number
  sizes?: string
  eager?: boolean
}>(), {
  width: 800,
  sizes: '(max-width: 720px) 50vw, 25vw'
})

/*
 * Visible by default (so server-rendered HTML always shows the photo).
 * Only an image that is still downloading when the page wakes up is hidden,
 * then faded in on load: progressive enhancement, never a blank page.
 */
const state = ref<'idle' | 'pending' | 'loaded'>('idle')
const instance = getCurrentInstance()
onMounted(() => {
  const node = instance?.proxy?.$el as HTMLImageElement | undefined
  state.value = node?.complete && node.naturalWidth ? 'loaded' : 'pending'
})
</script>

<style scoped>
.photo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: var(--surface-2);
  transition: opacity 700ms var(--ease-out);
}
.photo.pending { opacity: 0; }
</style>
