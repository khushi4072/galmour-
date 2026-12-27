<template>
  <div class="container checkout">
    <nav class="crumbs" aria-label="Breadcrumb">
      <NuxtLink to="/">Home</NuxtLink><span>/</span>
      <button class="crumb-btn" @click="openDrawer('bag')">Bag</button><span>/</span>
      <span aria-current="page">Checkout</span>
    </nav>

    <ClientOnly>
      <div v-if="!lines.length" class="empty">
        <AppIcon name="bag" />
        <h1>Your bag is empty</h1>
        <p>Add something you love, then come back to check out.</p>
        <NuxtLink to="/shop" class="btn">Explore the shop <AppIcon name="arrow" class="arrow" style="width:18px" /></NuxtLink>
      </div>

      <div v-else class="grid">
        <!-- ---------- details ---------- -->
        <form class="details" novalidate @submit.prevent="placeOrder">
          <h1>Checkout</h1>
          <p class="lead">
            No account needed.
            <template v-if="!user"><NuxtLink to="/account">Sign in</NuxtLink> to fill this in faster.</template>
            <template v-else>Signed in as <b>{{ user.email }}</b>.</template>
          </p>

          <fieldset class="step">
            <legend><span class="step__n">1</span> Contact</legend>
            <div class="row">
              <CheckoutField id="name" v-model="customer.name" label="Full name" autocomplete="name" :error="shown('name')" @blur="touch('name')" />
            </div>
            <div class="row row--2">
              <CheckoutField id="email" v-model="customer.email" label="Email" type="email" autocomplete="email" inputmode="email" :error="shown('email')" @blur="touch('email')" />
              <CheckoutField id="phone" v-model="customer.phone" label="Mobile number" type="tel" autocomplete="tel-national" inputmode="numeric" prefix="+91" :error="shown('phone')" @blur="touch('phone')" />
            </div>
          </fieldset>

          <fieldset class="step">
            <legend><span class="step__n">2</span> Delivery address</legend>
            <div class="row">
              <CheckoutField id="line1" v-model="address.line1" label="House no., building, street" autocomplete="address-line1" :error="shown('line1')" @blur="touch('line1')" />
            </div>
            <div class="row">
              <CheckoutField id="line2" v-model="address.line2" label="Area, landmark (optional)" autocomplete="address-line2" />
            </div>
            <div class="row row--3">
              <CheckoutField id="pincode" v-model="address.pincode" label="PIN code" autocomplete="postal-code" inputmode="numeric" maxlength="6" :error="shown('pincode')" @blur="touch('pincode')" />
              <CheckoutField id="city" v-model="address.city" label="City" autocomplete="address-level2" :error="shown('city')" @blur="touch('city')" />
              <label class="select-field" :class="{ invalid: shown('state') }">
                <span>State</span>
                <select id="state" v-model="address.state" class="field" autocomplete="address-level1" @blur="touch('state')">
                  <option value="" disabled>Choose…</option>
                  <option v-for="s in INDIAN_STATES" :key="s" :value="s">{{ s }}</option>
                </select>
                <small v-if="shown('state')">{{ shown('state') }}</small>
              </label>
            </div>
          </fieldset>

          <fieldset class="step">
            <legend><span class="step__n">3</span> Payment</legend>
            <div class="paybox">
              <div>
                <b>Razorpay</b>
                <span>UPI, cards, netbanking and wallets</span>
              </div>
              <div class="paybox__chips"><span>UPI</span><span>Visa</span><span>Mastercard</span><span>RuPay</span></div>
            </div>
            <p v-if="mode === 'demo'" class="demo-note">
              <AppIcon name="sparkle" /> Demo mode: payments are simulated until Razorpay keys are added. No money is charged.
            </p>
          </fieldset>

          <p v-if="serverError" class="server-error" role="alert">{{ serverError }}</p>

          <button class="btn btn--accent btn--block place" type="submit" :disabled="busy">
            <span v-if="busy" class="spinner" aria-hidden="true" />
            {{ busy ? 'Starting secure payment…' : `Pay ${money(total)}` }}
          </button>
          <p class="fine"><AppIcon name="lock" /> Your payment is processed securely. We never see your card details.</p>
        </form>

        <!-- ---------- summary ---------- -->
        <aside class="summary" aria-label="Order summary">
          <h2>Order summary <small>{{ count }} {{ count === 1 ? 'item' : 'items' }}</small></h2>
          <ul class="lines">
            <li v-for="l in lines" :key="l.product.id">
              <div class="lines__pic">
                <ProductImage :id="l.product.image" :alt="l.product.name" :ratio="1.25" :width="160" sizes="64px" />
                <span class="lines__qty">{{ l.qty }}</span>
              </div>
              <div class="lines__info">
                <NuxtLink :to="`/products/${l.product.slug}`">{{ l.product.name }}</NuxtLink>
                <small>{{ money(l.product.price) }} each</small>
              </div>
              <b>{{ money(l.product.price * l.qty) }}</b>
            </li>
          </ul>
          <dl class="totals">
            <div><dt>Subtotal</dt><dd>{{ money(subtotal) }}</dd></div>
            <div><dt>Shipping</dt><dd>{{ shipping ? money(shipping) : 'Free' }}</dd></div>
            <div v-if="gst !== null"><dt>Includes GST</dt><dd>{{ money(gst) }}</dd></div>
            <div class="totals__grand"><dt>Total</dt><dd>{{ money(total) }}</dd></div>
          </dl>
          <p v-if="shipping" class="nudge">Add {{ money(FREE_SHIPPING_AT - subtotal) }} more for free shipping.</p>
          <p class="incl">All prices include taxes.</p>
        </aside>
      </div>

      <DemoPaymentSheet
        v-if="pending"
        :open="sheetOpen"
        :amount="total"
        :order-number="pending.number"
        :razorpay-order-id="pending.razorpayOrderId"
        @success="confirm"
        @failure="onFailure"
        @dismiss="onDismiss"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Checkout · The Graceful Glamourr' })

const { bag, money, clearBag } = useShop()
const { user } = useAuth()
const { toast, openDrawer } = useUi()
const { byId } = await useCatalog()
const { data: config } = await useFetch('/api/checkout/config', { key: 'checkout-config' })
const mode = computed(() => config.value?.mode ?? 'demo')

/* ---------- bag → lines (prices shown here; the server recomputes them) ---------- */
const lines = computed(() =>
  Object.entries(bag.value)
    .map(([id, qty]) => ({ product: byId(id)!, qty }))
    .filter(l => l.product && l.qty > 0)
)
const count = computed(() => lines.value.reduce((n, l) => n + l.qty, 0))
const subtotal = computed(() => lines.value.reduce((s, l) => s + l.product.price * l.qty, 0))
const shipping = computed(() => shippingFor(subtotal.value))
const total = computed(() => subtotal.value + shipping.value)
/* GST is shown only when every product has a rate set in the admin */
const gst = computed(() => {
  if (!lines.value.every(l => typeof l.product.gst_rate === 'number')) return null
  return lines.value.reduce((s, l) => s + gstOf(l.product).gst * l.qty, 0)
})

/* ---------- form ---------- */
const customer = reactive({ name: '', email: '', phone: '' })
const address = reactive({ line1: '', line2: '', city: '', state: '', pincode: '' })
const SAVED = 'gg_checkout'

onMounted(() => {
  try { Object.assign(customer, JSON.parse(localStorage.getItem(SAVED) || '{}').customer ?? {}) } catch {}
  try { Object.assign(address, JSON.parse(localStorage.getItem(SAVED) || '{}').address ?? {}) } catch {}
  if (user.value) {
    customer.name ||= user.value.fullName
    customer.email ||= user.value.email
  }
})
watch(user, u => { if (u) { customer.name ||= u.fullName; customer.email ||= u.email } })

const errors = computed(() => checkoutErrors(customer, address))
const touched = reactive(new Set<string>())
const touch = (k: string) => touched.add(k)
const shown = (k: string) => (touched.has(k) ? errors.value[k] : undefined)

/* ---------- payment ---------- */
type Pending = { number: string; razorpayOrderId: string; amount: number; keyId: string | null; mode: 'live' | 'demo' }
const busy = ref(false)
const serverError = ref('')
const pending = ref<Pending | null>(null)
const sheetOpen = ref(false)

const placeOrder = async () => {
  ;['name', 'email', 'phone', 'line1', 'city', 'state', 'pincode'].forEach(touch)
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(first)?.focus()
    return
  }

  busy.value = true
  serverError.value = ''
  localStorage.setItem(SAVED, JSON.stringify({ customer, address }))
  try {
    pending.value = await $fetch<Pending>('/api/checkout/order', {
      method: 'POST',
      body: {
        items: lines.value.map(l => ({ productId: l.product.id, quantity: l.qty })),
        customer,
        address
      }
    })
    if (pending.value.mode === 'live') await openRazorpay(pending.value)
    else sheetOpen.value = true
  } catch (error: any) {
    serverError.value = error?.data?.statusMessage || error?.statusMessage || 'Something went wrong. Please try again.'
  } finally {
    busy.value = false
  }
}

/** Live mode: Razorpay's own Checkout window. */
const loadScript = () => new Promise<void>((resolve, reject) => {
  if ((window as any).Razorpay) return resolve()
  const s = document.createElement('script')
  s.src = 'https://checkout.razorpay.com/v1/checkout.js'
  s.onload = () => resolve()
  s.onerror = () => reject(new Error('Could not load Razorpay. Check your connection.'))
  document.head.appendChild(s)
})

const openRazorpay = async (p: Pending) => {
  await loadScript()
  const rzp = new (window as any).Razorpay({
    key: p.keyId,
    amount: p.amount,
    currency: 'INR',
    order_id: p.razorpayOrderId,
    name: 'The Graceful Glamourr',
    description: `Order ${p.number}`,
    prefill: { name: customer.name, email: customer.email, contact: customer.phone },
    notes: { order_number: p.number },
    theme: { color: '#d63a6e' },
    handler: confirm,
    modal: { ondismiss: onDismiss }
  })
  rzp.on('payment.failed', (r: any) => onFailure(r?.error?.description ?? 'Payment failed.'))
  rzp.open()
}

const confirm = async (payload: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
  if (!pending.value) return
  try {
    const { number } = await $fetch<{ number: string }>('/api/checkout/verify', {
      method: 'POST',
      body: { number: pending.value.number, ...payload }
    })
    clearBag()
    sheetOpen.value = false
    await navigateTo(`/order/${number}`)
  } catch (error: any) {
    sheetOpen.value = false
    serverError.value = error?.data?.statusMessage || 'We could not confirm your payment. If money was debited, it will be refunded automatically.'
  }
}

const onFailure = (reason: string) => {
  sheetOpen.value = false
  serverError.value = `Payment failed: ${reason} Your bag is safe. Please try again.`
}
const onDismiss = () => {
  sheetOpen.value = false
  toast('Payment cancelled. Your bag is saved.')
}

</script>

<style scoped>
.checkout { padding-block: var(--space-m) var(--space-xl); }
.crumbs { display: flex; gap: 8px; color: var(--mute); font-size: var(--step--1); margin-bottom: var(--space-m); }
.crumbs a:hover, .crumb-btn:hover { color: var(--ink); }
.crumb-btn { color: inherit; font: inherit; }

.grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(320px, 0.85fr); gap: var(--space-l); align-items: start; }

.details h1 { font-size: var(--step-4); letter-spacing: -0.04em; line-height: 1; }
.lead { margin: 12px 0 var(--space-m); color: var(--ink-2); }
.lead a { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }

.step { border: 0; margin: 0 0 var(--space-m); padding: 0; display: grid; gap: 12px; }
.step legend { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; padding: 0; font-size: var(--step-1); font-weight: 600; letter-spacing: -0.01em; }
.step__n { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--ink); color: var(--bg); font-size: 13px; }
.row { display: grid; gap: 12px; }
.row--2 { grid-template-columns: 1fr 1fr; }
.row--3 { grid-template-columns: 0.8fr 1fr 1.2fr; }

.select-field small { display: block; margin-top: 6px; color: oklch(55% 0.2 25); font-size: 12px; animation: err-in 300ms var(--ease-expo); }
@keyframes err-in { from { opacity: 0; transform: translateY(-4px); } }

.select-field { display: grid; gap: 0; position: relative; }
.select-field > span { position: absolute; left: 16px; top: 7px; z-index: 1; color: var(--mute); font-size: 12px; pointer-events: none; }
.select-field select { height: 56px; padding: 18px 12px 0 14px; font: inherit; }
.select-field.invalid select { border-color: oklch(58% 0.2 25); }

.paybox {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-radius: var(--radius-m);
  box-shadow: inset 0 0 0 2px var(--accent);
  background: color-mix(in oklch, var(--accent) 5%, var(--bg));
}
.paybox b { display: block; }
.paybox span { color: var(--ink-2); font-size: var(--step--1); }
.paybox__chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: end; }
.paybox__chips span { padding: 3px 8px; border-radius: 6px; background: var(--bg); box-shadow: inset 0 0 0 1px var(--line); font-size: 11px; font-weight: 600; color: var(--ink-2); }
.demo-note { display: flex; gap: 8px; align-items: center; padding: 10px 14px; border-radius: var(--radius-s); background: oklch(95% 0.05 85); color: oklch(38% 0.07 70); font-size: var(--step--1); }
.demo-note svg { width: 16px; flex: none; }
:root[data-theme='dark'] .demo-note { background: oklch(30% 0.05 85); color: oklch(90% 0.06 85); }

.server-error { margin-bottom: 14px; padding: 12px 16px; border-radius: var(--radius-s); background: oklch(95% 0.04 25); color: oklch(45% 0.17 25); animation: err-in 300ms var(--ease-expo); }
:root[data-theme='dark'] .server-error { background: oklch(28% 0.07 25); color: oklch(88% 0.07 25); }
.place { min-height: 58px; font-size: var(--step-1); gap: 10px; }
.spinner { width: 18px; height: 18px; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent; animation: spin 700ms linear infinite; }
@keyframes spin { to { rotate: 1turn; } }
.fine { display: flex; gap: 6px; align-items: center; justify-content: center; margin-top: 12px; color: var(--mute); font-size: 12px; }
.fine svg { width: 13px; }

.summary {
  position: sticky;
  top: calc(var(--header-h) + 20px);
  padding: var(--space-m);
  border-radius: var(--radius-l);
  background: var(--surface-2);
}
.summary h2 { display: flex; justify-content: space-between; align-items: baseline; font-size: var(--step-1); margin-bottom: 18px; }
.summary h2 small { color: var(--mute); font-size: var(--step--1); font-weight: 400; }
.lines { list-style: none; margin: 0; padding: 8px 0 0; display: grid; gap: 14px; max-height: 42vh; overflow: auto; }
.lines li { display: grid; grid-template-columns: 64px 1fr auto; gap: 14px; align-items: center; }
.lines__pic { position: relative; border-radius: 12px; overflow: visible; }
.lines__pic :deep(img) { border-radius: 12px; }
.lines__qty { position: absolute; top: -7px; right: -7px; display: grid; place-items: center; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; background: var(--ink); color: var(--bg); font-size: 12px; font-weight: 600; }
.lines__info { display: grid; min-width: 0; }
.lines__info a { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lines__info small { color: var(--mute); }
.totals { margin: 20px 0 0; padding-top: 16px; border-top: 1px solid var(--line); display: grid; gap: 8px; }
.totals div { display: flex; justify-content: space-between; }
.totals dt { color: var(--ink-2); }
.totals dd { margin: 0; font-variant-numeric: tabular-nums; }
.totals__grand { margin-top: 6px; padding-top: 12px; border-top: 1px solid var(--line); font-size: var(--step-1); font-weight: 600; }
.totals__grand dt { color: var(--ink); }
.nudge { margin-top: 14px; padding: 10px 12px; border-radius: var(--radius-s); background: var(--bg); color: var(--accent-deep); font-size: var(--step--1); }
.incl { margin-top: 10px; color: var(--mute); font-size: 12px; }

.empty { display: grid; justify-items: center; gap: 12px; padding: var(--space-xl) 0; text-align: center; }
.empty svg { width: 48px; color: var(--accent); }
.empty h1 { font-size: var(--step-3); }
.empty p { color: var(--ink-2); }

@media (max-width: 900px) {
  .grid { grid-template-columns: 1fr; }
  .summary { position: static; order: -1; }
}
@media (max-width: 560px) {
  .row--2, .row--3 { grid-template-columns: 1fr; }
}
</style>
