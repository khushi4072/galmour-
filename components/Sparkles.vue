<template>
  <!-- Little 4-point stars that twinkle at different times. Purely decorative. -->
  <div class="sparkles" aria-hidden="true">
    <svg
      v-for="(s, i) in stars"
      :key="i"
      viewBox="0 0 24 24"
      :style="{ top: s.top, left: s.left, width: `${s.size}px`, animationDelay: `${i * -0.7}s` }"
    >
      <path d="M12 0c.8 6.6 5.4 11.2 12 12-6.6.8-11.2 5.4-12 12-.8-6.6-5.4-11.2-12-12C6.6 11.2 11.2 6.6 12 0Z" />
    </svg>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ stars?: { top: string; left: string; size: number }[] }>(), {
  stars: () => [
    { top: '6%', left: '12%', size: 18 },
    { top: '18%', left: '88%', size: 26 },
    { top: '62%', left: '4%', size: 14 },
    { top: '84%', left: '78%', size: 20 },
    { top: '40%', left: '96%', size: 12 }
  ]
})
</script>

<style scoped>
.sparkles { position: absolute; inset: 0; pointer-events: none; }
svg {
  position: absolute;
  fill: var(--accent);
  animation: twinkle 3.6s var(--ease-in-out) infinite;
}
@keyframes twinkle {
  0%, 100% { opacity: 0.25; transform: scale(0.6) rotate(0deg); }
  50% { opacity: 1; transform: scale(1) rotate(45deg); }
}
</style>
