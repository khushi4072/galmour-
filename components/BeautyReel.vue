<template>
  <!-- A strip of short films that drifts sideways like a movie reel. Visitors can swipe it, hover to stop it, or pause it. -->
  <div class="reel">
    <div
      ref="strip"
      class="reel__strip"
      @pointerenter="held = true"
      @pointerleave="held = false"
      @touchstart.passive="held = true"
      @touchend.passive="release"
      @focusin="held = true"
      @focusout="held = false"
    >
      <!-- the clips are listed twice so the drift can loop without a gap; the copy is hidden from screen readers -->
      <NuxtLink
        v-for="(clip, i) in [...clips, ...clips]"
        :key="i"
        :to="clip.to"
        class="reel__clip"
        :aria-hidden="i >= clips.length || undefined"
        :tabindex="i >= clips.length ? -1 : undefined"
      >
        <video :src="`/videos/reel/${clip.file}.mp4`" :poster="`/videos/reel/${clip.file}.jpg`" width="432" height="768" muted loop playsinline preload="none" />
        <canvas width="432" height="768" aria-hidden="true" />
        <span class="reel__label"><small>{{ clip.kind }}</small>{{ clip.title }}</span>
      </NuxtLink>
    </div>

    <button type="button" class="reel__pause" @click="toggle">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="running ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5l11 7-11 7z'" /></svg>
      {{ running ? 'Pause' : 'Play' }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/** `file` is the name of an .mp4 and a matching .jpg still in public/videos/reel (432 × 768, a few seconds long). */
defineProps<{ clips: { file: string; kind: string; title: string; to: RouteLocationRaw }[] }>()

const SPEED = 34 // pixels per second

const strip = ref<HTMLElement | null>(null)
const running = ref(false)
const held = ref(false)
const inView = new Set<HTMLVideoElement>()
let observer: IntersectionObserver | undefined
let frame = 0
let last = 0
let position = 0
let releaseTimer: ReturnType<typeof setTimeout> | undefined

function drift(now: number) {
  frame = requestAnimationFrame(drift)
  const el = strip.value
  const elapsed = Math.min(now - last, 60)
  last = now
  if (!el || held.value || !inView.size) return
  // follow the visitor if they swiped since the last frame
  if (Math.abs(el.scrollLeft - position) > 2) position = el.scrollLeft
  const first = el.children[0] as HTMLElement
  const copy = el.children[el.children.length / 2] as HTMLElement
  const loop = copy.offsetLeft - first.offsetLeft
  position += (SPEED * elapsed) / 1000
  if (position >= loop) position -= loop
  el.scrollLeft = position
}

function play(video: HTMLVideoElement) {
  video.muted = true
  video.play().catch(() => {})
}
function start() {
  running.value = true
  last = performance.now()
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(drift)
  inView.forEach(play)
}
function stop() {
  running.value = false
  cancelAnimationFrame(frame)
  inView.forEach(v => v.pause())
}
const toggle = () => (running.value ? stop() : start())
// let a swipe finish gliding before the drift takes over again
function release() {
  clearTimeout(releaseTimer)
  releaseTimer = setTimeout(() => { held.value = false }, 1200)
}

/**
 * Several videos on screen make Chrome drop the whole page to 30 frames a second, so the drift stutters.
 * Painting each frame to a canvas avoids that. Browsers without frame callbacks keep showing the video itself.
 */
function paint(video: HTMLVideoElement) {
  const canvas = video.nextElementSibling as HTMLCanvasElement
  const context = canvas.getContext('2d')
  if (!context || !('requestVideoFrameCallback' in video)) return
  const draw = () => {
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    video.style.visibility = 'hidden'
    video.requestVideoFrameCallback(draw)
  }
  video.requestVideoFrameCallback(draw)
}

onMounted(() => {
  // only clips on screen play, so phones never decode more than a few at once
  observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const video = target as HTMLVideoElement
      if (isIntersecting) {
        inView.add(video)
        if (running.value) play(video)
      } else {
        inView.delete(video)
        video.pause()
      }
    }
  })
  strip.value?.querySelectorAll('video').forEach(v => {
    paint(v)
    observer!.observe(v)
  })
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  if (!saveData && !matchMedia('(prefers-reduced-motion: reduce)').matches) start()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  clearTimeout(releaseTimer)
})
</script>

<style scoped>
.reel { position: relative; }
.reel__strip {
  position: relative;
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding: 8px var(--space-m) 80px;
  margin-bottom: -40px;
  scrollbar-width: none;
}
.reel__strip::-webkit-scrollbar { display: none; }
.reel__clip {
  position: relative;
  flex: none;
  width: clamp(190px, 19vw, 270px);
  aspect-ratio: 9 / 16;
  border-radius: 20px;
  overflow: hidden;
  background: var(--blush);
  box-shadow: var(--raise);
}
.reel__clip:focus-visible { outline-offset: 4px; }
.reel__clip canvas { position: absolute; inset: 0; pointer-events: none; }
.reel__clip :is(video, canvas) { display: block; width: 100%; height: 100%; object-fit: cover; transition: scale 1.2s var(--ease-out); }
.reel__clip:hover :is(video, canvas) { scale: 1.04; }
.reel__label {
  position: absolute;
  inset: auto 0 0;
  padding: 72px 18px 18px;
  background: linear-gradient(0deg, oklch(22% 0.05 355 / 0.72), transparent);
  color: #fff;
  font: 500 1.2rem/1.25 var(--font-display);
}
.reel__label small { display: block; margin-bottom: 2px; font: 500 12px/1.5 var(--font-body); }
.reel__pause {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  margin: 0 auto;
  padding: 0 20px 0 16px;
  border-radius: var(--radius-pill);
  box-shadow: inset 0 0 0 1px var(--line);
  color: var(--ink-2);
  font-size: 14px;
}
.reel__pause svg { width: 16px; color: var(--accent); }
.reel__pause:hover { color: var(--ink); background: var(--surface-2); }
@media (max-width: 720px) { .reel__strip { gap: 12px; padding: 8px 16px 80px; margin-bottom: -52px; } }
</style>
