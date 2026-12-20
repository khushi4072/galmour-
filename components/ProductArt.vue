<template>
  <svg
    viewBox="0 0 200 250"
    preserveAspectRatio="xMidYMid slice"
    role="img"
    :aria-label="name"
    :style="svgStyle"
  >
    <defs>
      <linearGradient :id="u + 'b'">
        <stop offset="0" :stop-color="color" />
        <stop offset="1" :stop-color="color" />
      </linearGradient>
      <linearGradient :id="u + 'o'" x2="1" y2="1">
        <stop offset="0" stop-color="#8a6a3c" />
        <stop offset="0.25" stop-color="#fbeabb" />
        <stop offset="0.5" stop-color="#b8935a" />
        <stop offset="0.75" stop-color="#ead09a" />
        <stop offset="1" stop-color="#80602f" />
      </linearGradient>
      <linearGradient :id="u + 's'">
        <stop stop-color="#000" stop-opacity="0.38" />
        <stop offset="0.3" stop-color="#fff" stop-opacity="0.25" />
        <stop offset="0.65" stop-color="#000" stop-opacity="0" />
        <stop offset="1" stop-color="#000" stop-opacity="0.42" />
      </linearGradient>
      <radialGradient :id="u + 'k'" cx="0.3" cy="0.2" r="1">
        <stop :stop-color="bgColor[0]" />
        <stop offset="1" :stop-color="bgColor[1]" />
      </radialGradient>
    </defs>

    <!-- Background -->
    <rect x="0" y="0" width="200" height="250" :fill="`url(#${u}k)`" />
    <path d="M0 0H70L200 190V250H150Z" fill="#fff" opacity="0.16" />
    <rect x="28" y="212" width="144" height="38" :fill="bgColor[1]" />
    <ellipse cx="100" cy="212" rx="72" ry="9" :fill="bgColor[0]" />
    <ellipse cx="112" cy="212" rx="54" ry="5" fill="#0003" />

    <!-- Product Shape -->
    <g :transform="variant === 2 ? 'rotate(-7 100 210)' : ''">
      <!-- Drop Shape -->
      <template v-if="shape === 'drop'">
        <rect x="92" y="38" width="16" height="32" fill="#2a161f" rx="8" />
        <rect x="82" y="66" width="36" height="24" :fill="`url(#${u}o)`" rx="2" />
        <rect x="65" y="88" width="70" height="122" :fill="`url(#${u}b)`" rx="14" />
        <rect x="65" y="88" width="70" height="122" :fill="`url(#${u}s)`" rx="14" />
        <rect x="72" y="132" width="56" height="34" fill="#fbf7f2" rx="1" />
        <g text-anchor="middle" fill="#3a1d29" font-family="'Cormorant Garamond',serif">
          <text x="100" y="148" font-size="7.5" letter-spacing="0.5">GLAMOURR</text>
          <text x="100" y="159" font-size="6">{{ nameLastTwo }}</text>
        </g>
      </template>

      <!-- Jar Shape -->
      <template v-else-if="shape === 'jar'">
        <rect x="54" y="120" width="92" height="30" :fill="`url(#${u}o)`" rx="2" />
        <rect x="50" y="148" width="100" height="62" :fill="`url(#${u}b)`" rx="10" />
        <rect x="50" y="148" width="100" height="62" :fill="`url(#${u}s)`" rx="10" />
        <rect x="70" y="162" width="60" height="34" fill="#fbf7f2" rx="1" />
        <g text-anchor="middle" fill="#3a1d29" font-family="'Cormorant Garamond',serif">
          <text x="100" y="178" font-size="7.5" letter-spacing="0.5">GLAMOURR</text>
          <text x="100" y="189" font-size="6">{{ nameLastTwo }}</text>
        </g>
      </template>

      <!-- Tube Shape -->
      <template v-else-if="shape === 'tube'">
        <path d="M66 62H134L126 190H74Z" :fill="`url(#${u}b)`" />
        <path d="M66 62H134L126 190H74Z" :fill="`url(#${u}s)`" />
        <rect x="66" y="56" width="68" height="8" :fill="`url(#${u}b)`" rx="1" />
        <rect x="75" y="188" width="50" height="22" :fill="`url(#${u}o)`" rx="2" />
        <rect x="76" y="108" width="48" height="34" fill="#fbf7f2" rx="1" />
        <g text-anchor="middle" fill="#3a1d29" font-family="'Cormorant Garamond',serif">
          <text x="100" y="124" font-size="7.5" letter-spacing="0.5">GLAMOURR</text>
          <text x="100" y="135" font-size="6">{{ nameLastTwo }}</text>
        </g>
      </template>

      <!-- Perfume Shape -->
      <template v-else-if="shape === 'perf'">
        <rect x="82" y="64" width="36" height="40" :fill="`url(#${u}o)`" rx="2" />
        <rect x="91" y="102" width="18" height="14" :fill="`url(#${u}o)`" rx="2" />
        <rect x="55" y="114" width="90" height="96" :fill="`url(#${u}b)`" rx="8" />
        <rect x="55" y="114" width="90" height="96" :fill="`url(#${u}s)`" rx="8" />
        <rect x="70" y="148" width="60" height="34" fill="#fbf7f2" rx="1" />
        <g text-anchor="middle" fill="#3a1d29" font-family="'Cormorant Garamond',serif">
          <text x="100" y="164" font-size="7.5" letter-spacing="0.5">GLAMOURR</text>
          <text x="100" y="175" font-size="6">{{ nameLastTwo }}</text>
        </g>
      </template>

      <!-- Lipstick Shape -->
      <template v-else-if="shape === 'lip'">
        <path d="M87 104V66Q90 50 113 42V104Z" :fill="color" />
        <rect x="83" y="102" width="34" height="30" :fill="`url(#${u}o)`" rx="2" />
        <rect x="78" y="130" width="44" height="80" fill="#2a161f" />
        <rect x="84" y="136" width="3" height="66" fill="#fff5" />
        <rect x="78" y="146" width="44" height="5" :fill="`url(#${u}o)`" rx="2" />
      </template>
    </g>
  </svg>
</template>

<script setup lang="ts">
const props = defineProps<{
  name: string
  color: string
  shape: string
  variant?: number // 0, 1, 2
  index?: number
}>()

const u = computed(() => `p${props.index ?? Math.floor(Math.random() * 100000)}`)

const bgColor = computed(() => {
  const bgs = [
    ['#f6efeb', '#dccbc2'],
    ['#f3e3e4', '#cfa9ae'],
    ['#ece7df', '#bfb2a2']
  ]
  return bgs[( (props.index || 0) + (props.variant || 0) ) % 3]
})

const nameLastTwo = computed(() => {
  return props.name.split(' ').slice(-2).join(' ')
})

const svgStyle = computed(() => {
  // Add any custom styles if needed
  return {}
})
</script>
