# UI techniques used in this storefront

A study guide: each modern UI/UX pattern, why it's used, and where to find it.
Original version is backed up in `../galmour-backup-2026-12-20`.

## 1. Design system (start here)
**File:** `assets/css/main.css`

| Technique | What to look for | Why |
|---|---|---|
| **Design tokens** | `--bg`, `--ink`, `--accent`, `--space-*`, `--radius-*` in `:root` | Change the brand in one place. Components never hard-code colours. |
| **OKLCH colours** | `oklch(57% 0.2 5)` | Lightness is even across hues, which makes light and dark themes easy to balance. |
| **`color-mix()`** | `color-mix(in oklch, var(--accent) 18%, transparent)` | Tints and transparent versions without adding new tokens. |
| **Fluid type** | `--step-0` … `--step-4` using `clamp()` | Text scales smoothly from phone to desktop without breakpoints. |
| **Spring easing** | `--ease-spring: linear(...)` | Real bouncy motion in pure CSS. |
| **`:focus-visible`** | base section | Focus ring for keyboard users only, not on mouse clicks. |
| **Reduced motion** | `@media (prefers-reduced-motion)` | Accessibility: turns animation off for people who ask for it. |

## 2. Motion
| Technique | Where |
|---|---|
| **Scroll-driven animations** (`animation-timeline: view()`) | `.reveal` in `main.css`; the story words that light up in `pages/index.vue`; review bars in `products/[id].vue` |
| **Scroll progress bar** (`animation-timeline: scroll(root)`) | `layouts/default.vue` `.progress` |
| **View Transitions API**: page cross-fade | `nuxt.config.ts` → `experimental.viewTransition`, styles in `main.css` |
| **Shared-element morph** (card image → product page) | `ProductCard.vue` `markForTransition()` + `view-transition-name: product-hero` in `products/[id].vue` |
| **Circular dark-mode reveal** | `composables/useUi.ts` `toggleTheme()` |
| **Auto-rotating campaign hero** with story-style progress bars | `pages/index.vue` `.hero`: the bar's CSS `animationend` advances the slide, and hovering pauses it |
| **Animated gradients via `@property`** | `--c1`, `--c2` and `--tint` registered in `main.css`, so background colours glide between slides and categories |
| **Second photo on hover** | `ProductCard.vue` and category tiles: a lifestyle shot cross-fades over the product shot |
| **Arch hero with clip-path wipe** | `pages/index.vue` `.arch__slide.on`: `clip-path: inset(100% 0 0 0) → inset(0)` reveals the new photo upward while the image settles from `scale(1.2)` |
| **Masked headline reveal** | `.line { overflow: hidden }` + child `translateY(108%) → 0`, staggered with `--d` |
| **Photo inside the headline** | `.pill`: an inline rounded image whose width animates from 0 |
| **SVG progress ring** | `.ring`: `stroke-dashoffset` animates to 0; `animationend` advances the slide, hover pauses it |
| **Text on a circle** | `.seal`: SVG `<textPath>` on a circle path, rotated forever |
| **Pointer parallax** | `onPointer` writes `--mx/--my`; each `.fcard` moves by `--depth` times that |
| **Crossing marquee ribbons** | `.ribbons`: two rotated strips scrolling in opposite directions |
| **Fanned cards from one index** | offer `.offer__card`: `--i` (-1, 0, 1) drives offset, tilt and drop (i²) |
| **Expo easing** | `--ease-expo: cubic-bezier(0.16, 1, 0.3, 1)`: the fast-then-soft curve behind the crisp feel |
| **FLIP list animations** | `<TransitionGroup>` in `shop.vue` (grid reorder) and `CartDrawer.vue` |
| **Infinite marquee** | announcement bar + origins strip (two copies, `translateX(-50%)`) |

## 3. Layout
| Technique | Where |
|---|---|
| **Staggered editorial grid** | category tiles: every second column is offset with `translate` |
| **Filterable carousel** | best sellers: segmented control + `TransitionGroup` inside a scroll-snap rail |
| **Auto-fill grid** (no breakpoints) | `.product-grid` in `main.css` |
| **Container queries** | `ProductCard.vue` `@container`: the card adapts to its own width |
| **Native scroll-snap carousel** | "Best sellers" `.rail`: swipeable, no library |
| **Sticky buy box / sticky toolbar** | `products/[id].vue` `.buy`, `shop.vue` `.toolbar` |
| **Glassmorphism** | header, toolbar and sticky bar (`backdrop-filter: blur()`) |

## 4. UX patterns
| Pattern | Where |
|---|---|
| **⌘K command palette** with keyboard navigation and highlighted matches | `CommandPalette.vue` |
| **Smart header** (hides on scroll down, glass on scroll) | `TheHeader.vue` |
| **Slide-over cart** with free-shipping progress | `CartDrawer.vue` |
| **Quick view modal** | `QuickView.vue` |
| **Toasts with an action** ("View bag") | `ToastStack.vue` + `useUi().toast()` |
| **URL-synced filters** (shareable, survive refresh) | `shop.vue` `setQuery()` |
| **Split-screen auth page** with its own minimal layout | `pages/account.vue` + `layouts/auth.vue` (`definePageMeta({ layout: 'auth' })`) |
| **Floating labels, inline validation on blur, password strength meter** | `pages/account.vue` |
| **Height animation with `grid-template-rows: 0fr → 1fr`** | name field in sign-up, category taglines |
| **Custom checkbox from a real `<input>`** | `.check` / `.box` in `pages/account.vue` |
| **Hover zoom that follows the cursor** | `products/[id].vue` `moveZoom()` |
| **Mobile sticky "Add to bag"** | `products/[id].vue` `.sticky-bar` |
| **Animated `<details>` accordion** (no JS) | `interpolate-size` + `::details-content` |
| **Fractional star rating** with one gradient | `.stars` in `products/[id].vue` |
| **Focus trap, Esc to close, scroll lock** | `composables/useOverlay.ts` |
| **Skip link, ARIA roles, live regions** | `layouts/default.vue`, `ToastStack.vue` |

## Signature interactions (added 2026-12-20)
| Technique | Where | How it works |
|---|---|---|
| **First-visit intro curtain**: a rose line-draws, the wordmark rises letter by letter, a counter runs to 100%, then five panels lift in a stagger | `components/IntroCurtain.vue` | An inline head script sets `<html data-intro="on">` once per session (never for reduced motion), so the server HTML never changes and returning visitors never see a flash. SVG `pathLength="1"` + `stroke-dashoffset` draws the rose. Click to skip. |
| **Trailing cursor with labels** ("View", "Explore", "Scroll") | `components/LuxCursor.vue` + `data-cursor="…"` on any element | One `pointermove` listener; the ring eases towards the pointer each frame (lerp). The disc is a `::before` so `scale` never fights the JS `transform`. Mouse only: it is never mounted on touch or for reduced motion. |
| **Magnetic buttons** | every `.btn`, `.icon-btn`, `[data-magnetic]` | The same loop pulls the hovered button towards the pointer using the independent `translate` property (so existing `transform` hover effects keep working), then springs it back. |
| **3D tilt + holographic foil** | `ProductCard.vue` `tilt()` / `.card__shine` | The pointer position becomes `--rx --ry --px --py`; CSS rotates the card and moves a light spot plus an iridescent gradient (`mix-blend-mode: soft-light`). Fast transition while tracking, slow expo ease on release. |
| **Fly to bag** | `composables/useFlyToBag.ts` | A round copy of the photo arcs into the header bag (`[data-bag-target]`). Two nested layers (horizontal + rise-then-drop) make a real arc; the icon springs when it lands. Plain Web Animations API. |
| **Horizontal shelf moved by vertical scroll** | `components/OriginsJourney.vue` | A tall section with a sticky full-screen stage; `view-timeline` + `animation-range: contain` drives the track's `translateX(calc(-100% + 100vw))`. Pure CSS, no scroll listeners; falls back to a swipeable row. Stops are built live from each product's `origin`. |
| **Arch morph on hover** | `.stop__photo` | `border-radius` animates to `50% 50% … / 30% 30% …`, echoing the hero arch. |
| **Film grain** | `layouts/default.vue` `.grain` | An inline SVG `feTurbulence` noise tile at 5% opacity, `multiply` in light mode and `screen` in dark. |

## 5. Architecture
- **Global UI state** with `useState` → `composables/useUi.ts`, so there is no prop drilling (any component can open the bag).
- **One cached catalogue fetch** → `composables/useCatalog.ts`. Note the comment about starting `useFetch` calls *before* awaiting.
- **Responsive photos** → `components/ProductImage.vue` + `utils/img.ts`: `srcset`/`sizes`, lazy loading, `fetchpriority="high"` for the hero, and a fade-in that only applies to photos still downloading (server HTML always shows the image).
- **One place for imagery** → `utils/img.ts` (`photos`) and the `image` / `gallery` fields of each product in the Supabase admin. Swap an ID and the picture changes everywhere.
- **No-flash theme**: an inline head script in `nuxt.config.ts` sets the theme before first paint.

## Exercises to try next
1. Change `--accent` in `main.css` to `oklch(55% 0.15 160)` and watch the whole site re-theme.
2. Add `class="reveal"` to any element to make it animate in on scroll.
3. Give the shop grid a "2 / 3 / 4 columns" density toggle.
4. Build a real `/checkout` page with a multi-step form and a progress indicator.
5. Move the photos to `@nuxt/image` (`<NuxtImg>`) for automatic resizing, and add blur-up placeholders.
