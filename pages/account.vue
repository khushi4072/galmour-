<template>
  <div class="auth">
    <!-- ================= Brand panel ================= -->
    <aside class="panel" aria-hidden="true">
      <Sparkles :stars="[{ top: '16%', left: '90%', size: 22 }, { top: '44%', left: '93%', size: 14 }, { top: '30%', left: '6%', size: 16 }, { top: '9%', left: '58%', size: 12 }]" />
      <NuxtLink to="/" class="panel__brand" tabindex="-1">The Graceful <span>Glamourr</span></NuxtLink>

      <!-- product arch with orbiting badges -->
      <div class="panel__art">
        <div class="p-arch">
          <ProductImage :id="photos.offer" alt="" :ratio="1.25" :width="800" sizes="320px" eager />
        </div>
        <div class="p-thumb p-thumb--a"><ProductImage :id="photos.catMakeup" alt="" :ratio="1" :width="200" sizes="96px" eager /></div>
        <div class="p-thumb p-thumb--b"><ProductImage :id="photos.ingRose" alt="" :ratio="1" :width="200" sizes="96px" eager /></div>
        <div class="badge-float badge-float--a"><AppIcon name="gift" /> Birthday gift</div>
        <div class="badge-float badge-float--b"><b>10%</b> off your first order</div>
      </div>

      <div class="panel__copy">
        <span class="panel__eyebrow">Members only</span>
        <h2>Join the Glamourr Club</h2>
        <ul class="perks">
          <li v-for="perk in perks" :key="perk.text"><span><AppIcon :name="perk.icon" /></span>{{ perk.text }}</li>
        </ul>
      </div>

      <figure class="quote">
        <blockquote>“The samples alone are worth it. Every order feels like a little gift.”</blockquote>
        <figcaption>
          <div class="avatars">
            <span v-for="(c, i) in ['#f4a3c0', '#e0407a', '#c9a27e', '#8d1d3d']" :key="i" :style="{ background: c }">{{ 'ACYP'[i] }}</span>
          </div>
          <span><b>48,000+ members</b> · rate us 4.8 / 5</span>
        </figcaption>
      </figure>
    </aside>

    <!-- ================= Form side ================= -->
    <main class="side">
      <header class="side__top">
        <NuxtLink to="/" class="back"><AppIcon name="arrow" style="rotate:180deg" /> Back to store</NuxtLink>
        <NuxtLink to="/" class="side__brand">The Graceful <span>Glamourr</span></NuxtLink>
      </header>

      <div class="side__body">
        <!-- signed in -->
        <section v-if="user" class="welcome">
          <div class="avatar-lg">{{ initials }}</div>
          <span class="eyebrow">My account</span>
          <h1>Hello, {{ user.fullName.split(' ')[0] || 'there' }}</h1>
          <p class="sub">Signed in as {{ user.email }}</p>
          <div class="stats">
            <button @click="openDrawer('bag')"><b>{{ bagCount }}</b><span>In your bag</span></button>
            <button @click="openDrawer('wishlist')"><b>{{ wishlistCount }}</b><span>Saved items</span></button>
            <div><b>Gold</b><span>Club tier</span></div>
          </div>
          <NuxtLink to="/shop" class="btn btn--accent btn--block">Continue shopping <AppIcon name="arrow" class="arrow" style="width:18px" /></NuxtLink>
          <button class="btn btn--ghost btn--block" @click="signOut">Sign out</button>
        </section>

        <!-- sign in / sign up -->
        <section v-else class="form-wrap">
          <Transition name="swap" mode="out-in">
            <div :key="mode" class="heading">
              <h1>{{ isSignup ? 'Create your account' : 'Welcome back' }}</h1>
              <p class="sub">
                {{ isSignup ? 'Already a member?' : 'New to Glamourr?' }}
                <NuxtLink :to="{ query: { ...route.query, mode: isSignup ? undefined : 'signup' } }" replace class="switch">
                  {{ isSignup ? 'Sign in' : 'Create an account' }}
                </NuxtLink>
              </p>
            </div>
          </Transition>

          <div class="socials">
            <button type="button" class="social" @click="toast('Google sign-in is coming soon')"><AppIcon name="google" /> Google</button>
            <button type="button" class="social" @click="toast('Apple sign-in is coming soon')"><AppIcon name="apple" /> Apple</button>
          </div>
          <div class="divider"><span>or continue with email</span></div>

          <form novalidate @submit.prevent="submit">
            <div class="grow" :class="{ open: isSignup }">
              <div>
                <div class="field-wrap" :class="{ invalid: touched.name && errors.name }">
                  <label class="float">
                    <input v-model.trim="form.name" type="text" placeholder=" " autocomplete="name" :tabindex="isSignup ? 0 : -1" @blur="touched.name = true" />
                    <span>Full name</span>
                  </label>
                  <p v-if="touched.name && errors.name" class="err">{{ errors.name }}</p>
                </div>
              </div>
            </div>

            <div class="field-wrap" :class="{ invalid: touched.email && errors.email, valid: touched.email && !errors.email }">
              <label class="float">
                <input v-model.trim="form.email" type="email" placeholder=" " autocomplete="email" @blur="touched.email = true" />
                <span>Email address</span>
                <AppIcon v-if="touched.email && !errors.email" name="check" class="ok" />
              </label>
              <p v-if="touched.email && errors.email" class="err">{{ errors.email }}</p>
            </div>

            <div class="field-wrap" :class="{ invalid: touched.password && errors.password }">
              <label class="float">
                <input
                  v-model="form.password"
                  :type="showPw ? 'text' : 'password'"
                  placeholder=" "
                  :autocomplete="isSignup ? 'new-password' : 'current-password'"
                  @blur="touched.password = true"
                />
                <span>Password</span>
                <button type="button" class="pw" :aria-label="showPw ? 'Hide password' : 'Show password'" @click="showPw = !showPw">
                  {{ showPw ? 'Hide' : 'Show' }}
                </button>
              </label>
              <p v-if="touched.password && errors.password" class="err">{{ errors.password }}</p>
            </div>

            <!-- password strength (sign up only) -->
            <div v-if="isSignup && form.password" class="strength" :data-level="strength.level">
              <div class="strength__bars"><span v-for="n in 4" :key="n" :class="{ on: n <= strength.level }" /></div>
              <span class="strength__label">{{ strength.label }}</span>
              <ul class="rules">
                <li v-for="r in strength.rules" :key="r.text" :class="{ met: r.met }"><AppIcon name="check" /> {{ r.text }}</li>
              </ul>
            </div>

            <div class="row">
              <label v-if="isSignup" class="check">
                <input v-model="form.terms" type="checkbox" />
                <span class="box"><AppIcon name="check" /></span>
                <span>I agree to the <a href="#" @click.prevent>Terms</a> and <a href="#" @click.prevent>Privacy policy</a></span>
              </label>
              <template v-else>
                <label class="check">
                  <input v-model="form.remember" type="checkbox" />
                  <span class="box"><AppIcon name="check" /></span>
                  <span>Remember me</span>
                </label>
                <button type="button" class="link" @click="toast('Password reset is coming soon')">Forgot password?</button>
              </template>
            </div>

            <Transition name="fade">
              <p v-if="serverError" class="alert" role="alert">{{ serverError }}</p>
            </Transition>

            <button type="submit" class="btn btn--accent btn--block submit" :disabled="loading">
              <span v-if="loading" class="spinner" aria-hidden="true" />
              {{ loading ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in' }}
              <AppIcon v-if="!loading" name="arrow" class="arrow" style="width:18px" />
            </button>
          </form>

          <div v-if="!isSignup" class="demo">
            <div>
              <b>Just exploring?</b>
              <span>Use the demo account to look around.</span>
            </div>
            <button type="button" class="chip" @click="fillDemo">Fill demo login</button>
          </div>

          <p class="secure"><AppIcon name="lock" /> Your details are encrypted and never shared.</p>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const route = useRoute()
const { user, login, signup, logout, loading } = useAuth()
const { loadData, bagCount, wishlistCount } = useShop()
const { toast, openDrawer } = useUi()

const isSignup = computed(() => route.query.mode === 'signup')
const mode = computed(() => (isSignup.value ? 'signup' : 'login'))
useHead({ title: () => (user.value ? 'My account' : isSignup.value ? 'Create account' : 'Sign in') + ' · The Graceful Glamourr' })


const perks = [
  { icon: 'sparkle', text: '10% off your first order' },
  { icon: 'gift', text: 'Free samples and a birthday gift' },
  { icon: 'truck', text: 'Early access to new arrivals' },
  { icon: 'heart', text: 'Save your wishlist on every device' }
] as const

const form = reactive({ name: '', email: '', password: '', terms: false, remember: true })
const touched = reactive({ name: false, email: false, password: false })
const showPw = ref(false)
const serverError = ref('')

watch(mode, () => {
  serverError.value = ''
  Object.assign(touched, { name: false, email: false, password: false })
})

/* live validation: messages appear only after a field has been left (blur) or on submit */
const errors = computed(() => ({
  name: isSignup.value && form.name.length < 2 ? 'Please enter your name.' : '',
  email: !form.email ? 'Please enter your email.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'That email doesn’t look right.' : '',
  password: !form.password ? 'Please enter your password.' : isSignup.value && form.password.length < 6 ? 'Use at least 6 characters.' : ''
}))

const strength = computed(() => {
  const pw = form.password
  const rules = [
    { text: '6+ characters', met: pw.length >= 6 },
    { text: 'A number', met: /\d/.test(pw) },
    { text: 'Upper and lower case', met: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
    { text: 'A symbol', met: /[^A-Za-z0-9]/.test(pw) }
  ]
  const level = rules.filter(r => r.met).length
  return { level, rules, label: ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][level] }
})

const initials = computed(() =>
  (user.value?.fullName || user.value?.email || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
)

const fillDemo = () => {
  form.email = 'demo@glamour.test'
  form.password = 'demo123'
  touched.email = touched.password = true
}

const submit = async () => {
  Object.assign(touched, { name: true, email: true, password: true })
  serverError.value = ''
  if (errors.value.name || errors.value.email || errors.value.password) return
  if (isSignup.value && !form.terms) {
    serverError.value = 'Please accept the terms to create your account.'
    return
  }
  try {
    if (isSignup.value) await signup(form.email, form.password, form.name)
    else await login(form.email, form.password)
    await loadData()
    toast(`Welcome${user.value?.fullName ? ', ' + user.value.fullName.split(' ')[0] : ''}!`)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await navigateTo(redirect)
  } catch (err: any) {
    serverError.value = err?.data?.statusMessage || err?.statusMessage || 'Something went wrong. Please try again.'
  }
}

const signOut = async () => {
  await logout()
  await loadData()
  toast('You have been signed out')
}
</script>

<style scoped>
.auth {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 100dvh;
  padding: 12px;
  gap: 12px;
}

/* ---------- brand panel: pink & white ---------- */
.panel {
  position: sticky;
  top: 12px;
  display: flex;
  flex-direction: column;
  height: calc(100dvh - 24px);
  padding: clamp(24px, 3vw, 40px);
  border-radius: var(--radius-l);
  overflow: hidden;
  isolation: isolate;
  color: oklch(21% 0.02 350);
  background:
    radial-gradient(60% 45% at 50% 38%, oklch(100% 0 0 / 0.75) 0%, transparent 70%),
    radial-gradient(70% 60% at 100% 0%, oklch(86% 0.1 355) 0%, transparent 70%),
    linear-gradient(160deg, oklch(95% 0.04 355) 0%, oklch(89% 0.08 355) 100%);
}
.panel :deep(.sparkles) { z-index: 0; }
.panel__brand { position: relative; z-index: 1; font-size: 1.15rem; font-weight: 700; letter-spacing: -0.03em; }
.panel__brand span { color: var(--accent); }

.panel__art { position: relative; flex: 1; min-height: 240px; display: grid; place-items: center; }
.p-arch {
  position: relative;
  width: min(58%, 300px);
  aspect-ratio: 4 / 5;
  border: 6px solid #fff;
  border-radius: 999px 999px 24px 24px;
  overflow: hidden;
  box-shadow: 0 40px 70px -30px oklch(45% 0.16 358 / 0.5);
  animation: arch-up 1.2s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes arch-up { from { opacity: 0; transform: translateY(40px) scale(0.95); } }
.p-thumb {
  position: absolute;
  width: 92px;
  aspect-ratio: 1;
  border: 4px solid #fff;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: var(--shadow-l);
  animation: bob 6s var(--ease-in-out) infinite;
}
.p-thumb--a { left: 8%; bottom: 14%; }
.p-thumb--b { right: 6%; top: 10%; width: 76px; animation-delay: -2s; }
@keyframes bob { 50% { transform: translateY(-10px); } }

.badge-float {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  border-radius: var(--radius-pill);
  background: #fff;
  box-shadow: var(--shadow-m);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  animation: bob 6s var(--ease-in-out) infinite;
}
.badge-float svg { width: 16px; color: var(--accent); }
.badge-float b { color: var(--accent); }
.badge-float--a { top: 18%; left: 4%; animation-delay: -1s; }
.badge-float--b { bottom: 8%; right: 4%; animation-delay: -3s; }

.panel__copy { position: relative; z-index: 1; }
.panel__eyebrow { font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--accent); }
.panel__copy h2 { margin-top: 6px; font-size: var(--step-3); font-weight: 500; letter-spacing: -0.04em; }
.perks { list-style: none; margin: 18px 0 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 12px 20px; }
.perks li { display: flex; align-items: center; gap: 10px; font-size: var(--step--1); color: oklch(35% 0.03 355); }
.perks span { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; background: #fff; color: var(--accent); box-shadow: var(--shadow-s); }
.perks svg { width: 16px; }

.quote {
  position: relative;
  z-index: 1;
  margin: 22px 0 0;
  padding: 18px 20px;
  border-radius: var(--radius-m);
  background: oklch(100% 0 0 / 0.7);
  backdrop-filter: blur(12px);
}
.quote blockquote { margin: 0; font-size: var(--step-0); line-height: 1.5; }
.quote figcaption { display: flex; align-items: center; gap: 12px; margin-top: 12px; font-size: 13px; color: oklch(45% 0.02 350); }
.quote b { color: oklch(21% 0.02 350); font-weight: 600; }
.avatars { display: flex; }
.avatars span {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin-left: -8px;
  border-radius: 50%;
  border: 2px solid #fff;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
}
.avatars span:first-child { margin-left: 0; }

/* ---------- form side ---------- */
.side { display: flex; flex-direction: column; padding: clamp(8px, 2vw, 24px) clamp(8px, 4vw, 48px); }
.side__top { display: flex; align-items: center; justify-content: space-between; min-height: 48px; }
.back { display: inline-flex; align-items: center; gap: 8px; font-size: var(--step--1); font-weight: 500; color: var(--ink-2); }
.back svg { width: 16px; transition: translate var(--dur) var(--ease-out); }
.back:hover { color: var(--ink); }
.back:hover svg { translate: -3px 0; }
.side__brand { display: none; font-weight: 700; letter-spacing: -0.03em; }
.side__brand span { color: var(--accent); }

.side__body { flex: 1; display: grid; place-items: center; padding-block: var(--space-l); }
.form-wrap, .welcome { width: min(420px, 100%); }

.heading h1, .welcome h1 { font-size: var(--step-3); font-weight: 500; letter-spacing: -0.04em; }
.sub { margin-top: 8px; color: var(--mute); }
.switch { color: var(--accent); font-weight: 600; }
.switch:hover { text-decoration: underline; text-underline-offset: 3px; }
.swap-enter-active, .swap-leave-active { transition: opacity 200ms, transform 250ms var(--ease-out); }
.swap-enter-from { opacity: 0; transform: translateY(8px); }
.swap-leave-to { opacity: 0; transform: translateY(-8px); }

.socials { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 28px; }
.social {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 50px;
  border-radius: var(--radius-s);
  box-shadow: inset 0 0 0 1px var(--line);
  font-weight: 500;
  transition: background-color var(--dur-fast), box-shadow var(--dur-fast);
}
.social:hover { background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--ink-2); }
.social svg { width: 20px; height: 20px; }

.divider { display: flex; align-items: center; gap: 14px; margin: 24px 0; font-size: 13px; color: var(--mute); }
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--line); }

form { display: grid; gap: 14px; }

/* the name field expands open in sign-up mode (grid 0fr -> 1fr animates height) */
.grow { display: grid; grid-template-rows: 0fr; margin-bottom: -14px; opacity: 0; transition: grid-template-rows 400ms var(--ease-out), opacity 300ms, margin 400ms var(--ease-out); }
.grow > div { overflow: hidden; }
.grow.open { grid-template-rows: 1fr; margin-bottom: 0; opacity: 1; }

.float { position: relative; display: block; }
.float input {
  width: 100%;
  height: 58px;
  padding: 22px 64px 6px 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-s);
  background: var(--surface);
  transition: border-color var(--dur-fast), box-shadow var(--dur-fast);
}
.float input:hover { border-color: color-mix(in oklch, var(--ink) 30%, var(--line)); }
.float input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px color-mix(in oklch, var(--accent) 14%, transparent); }
.float > span {
  position: absolute;
  left: 17px;
  top: 50%;
  translate: 0 -50%;
  color: var(--mute);
  pointer-events: none;
  transform-origin: left;
  transition: translate 200ms var(--ease-out), scale 200ms var(--ease-out), color 200ms;
}
.float input:focus + span,
.float input:not(:placeholder-shown) + span { translate: 0 -108%; scale: 0.78; }
.float input:focus + span { color: var(--accent); }
.invalid .float input { border-color: oklch(58% 0.2 25); }
.invalid .float input + span { color: oklch(58% 0.2 25); }
.ok { position: absolute; right: 16px; top: 50%; translate: 0 -50%; width: 18px; color: oklch(60% 0.14 150); }
.err { margin-top: 6px; font-size: 13px; color: oklch(55% 0.2 25); animation: shake 300ms; }
@keyframes shake { 25% { translate: -4px 0; } 75% { translate: 4px 0; } }
.pw {
  position: absolute;
  right: 10px;
  top: 50%;
  translate: 0 -50%;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2);
}
.pw:hover { background: var(--surface-2); }

.strength { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px 12px; margin-top: -4px; }
.strength__bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.strength__bars span { height: 4px; border-radius: 4px; background: var(--line); transition: background-color var(--dur); }
.strength[data-level='1'] .on { background: oklch(60% 0.2 25); }
.strength[data-level='2'] .on { background: oklch(75% 0.15 70); }
.strength[data-level='3'] .on { background: oklch(70% 0.14 130); }
.strength[data-level='4'] .on { background: oklch(60% 0.14 150); }
.strength__label { font-size: 12px; font-weight: 600; color: var(--ink-2); min-width: 64px; text-align: right; }
.rules { grid-column: 1 / -1; list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 12px; color: var(--mute); }
.rules li { display: inline-flex; align-items: center; gap: 4px; transition: color var(--dur); }
.rules svg { width: 13px; opacity: 0.35; transition: opacity var(--dur); }
.rules .met { color: oklch(52% 0.13 150); }
.rules .met svg { opacity: 1; }

.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14px; }
.check { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; color: var(--ink-2); }
.check input { position: absolute; opacity: 0; }
.check a { color: var(--ink); text-decoration: underline; text-underline-offset: 2px; }
.box {
  flex: none;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  box-shadow: inset 0 0 0 1.5px var(--line);
  color: transparent;
  transition: background-color var(--dur-fast), box-shadow var(--dur-fast), color var(--dur-fast);
}
.box svg { width: 14px; stroke-width: 2.5; }
.check input:checked + .box { background: var(--ink); box-shadow: none; color: var(--bg); }
.check input:focus-visible + .box { outline: 2px solid var(--accent); outline-offset: 2px; }
.link { font-weight: 500; color: var(--ink); }
.link:hover { color: var(--accent); }

.alert {
  padding: 12px 14px;
  border-radius: var(--radius-s);
  background: oklch(95% 0.03 25);
  color: oklch(48% 0.18 25);
  font-size: 14px;
  font-weight: 500;
}
.submit { height: 54px; margin-top: 4px; }
.spinner { width: 16px; height: 16px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 700ms linear infinite; }
@keyframes spin { to { rotate: 1turn; } }

.demo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
  padding: 14px 16px;
  border-radius: var(--radius-m);
  background: var(--surface-2);
  font-size: 13px;
}
.demo div { display: grid; }
.demo span { color: var(--mute); }
.demo .chip { flex: none; background: var(--bg); }

.secure { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 24px; font-size: 12px; color: var(--mute); }
.secure svg { width: 14px; }

/* ---------- signed in ---------- */
.welcome { display: grid; gap: 12px; text-align: center; justify-items: center; }
.avatar-lg {
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  margin-bottom: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, #c84d72, #5b2a4a);
  color: #fff;
  font-size: 1.6rem;
  font-weight: 700;
  box-shadow: 0 0 0 6px var(--surface-2);
}
.welcome .sub { margin: 0 0 12px; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; margin-bottom: 12px; }
.stats > * {
  display: grid;
  gap: 2px;
  padding: 16px 8px;
  border-radius: var(--radius-m);
  background: var(--surface-2);
  transition: transform var(--dur) var(--ease-out);
}
.stats button:hover { transform: translateY(-2px); }
.stats b { font-size: var(--step-2); font-weight: 700; letter-spacing: -0.03em; }
.stats span { font-size: 12px; color: var(--mute); }

@media (max-width: 900px) {
  .auth { grid-template-columns: 1fr; align-content: start; padding: 0; gap: 0; }
  /* the brand panel becomes a short pink header: arch photo + one line of copy */
  .panel {
    position: relative;
    top: 0;
    height: auto;
    padding: 18px 20px 26px;
    border-radius: 0 0 28px 28px;
  }
  .panel__art { min-height: 0; height: 190px; margin-top: 6px; }
  .p-arch { width: 132px; border-width: 4px; }
  .p-thumb { width: 64px; border-width: 3px; }
  .p-thumb--a { left: 12%; bottom: 8%; }
  .p-thumb--b { right: 12%; top: 6%; width: 54px; }
  .badge-float { padding: 6px 11px; font-size: 11.5px; }
  .badge-float--a { top: auto; bottom: 0; left: auto; right: 8%; }
  .badge-float--b { display: none; }
  .panel__copy { text-align: center; margin-top: 14px; }
  .panel__copy h2 { font-size: var(--step-2); }
  .perks, .quote { display: none; }
  .side__brand { display: none; }
  .side { padding: 16px 20px 40px; }
}
</style>
