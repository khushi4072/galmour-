<template>
  <div class="container done">
    <section class="hero">
      <svg class="tick" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="36" pathLength="1" />
        <path d="M24 41l11 11 22-24" pathLength="1" />
      </svg>
      <!-- a little confetti burst of petals -->
      <span v-for="n in 14" :key="n" class="petal" :style="{ '--a': `${n * 26}deg`, '--d': `${90 + (n % 4) * 28}px`, '--t': `${n * 18}ms` }" aria-hidden="true" />
      <span class="eyebrow">Order confirmed</span>
      <h1>Thank you, {{ firstName }}!</h1>
      <p>
        Your order <b>{{ order.dbNumber ? `#${order.dbNumber}` : order.number }}</b> is placed. A confirmation is on its way to <b>{{ order.customer.email }}</b>.
      </p>
      <p v-if="order.mode === 'demo'" class="demo">Demo payment: no money was charged.</p>
    </section>

    <div class="grid">
      <section class="card">
        <h2>What you ordered</h2>
        <ul class="lines">
          <li v-for="l in order.items" :key="l.productId">
            <div class="lines__pic">
              <ProductImage :id="l.image" :alt="l.name" :ratio="1.25" :width="160" sizes="64px" />
              <span class="lines__qty">{{ l.quantity }}</span>
            </div>
            <div class="lines__info">
              <NuxtLink :to="`/products/${l.slug}`">{{ l.name }}</NuxtLink>
              <small v-if="l.sku">SKU {{ l.sku }}</small>
            </div>
            <b>{{ money(l.price * l.quantity) }}</b>
          </li>
        </ul>
        <dl class="totals">
          <div><dt>Subtotal</dt><dd>{{ money(order.subtotal) }}</dd></div>
          <div><dt>Shipping</dt><dd>{{ order.shipping ? money(order.shipping) : 'Free' }}</dd></div>
          <div class="totals__grand"><dt>Paid</dt><dd>{{ money(order.amount) }}</dd></div>
        </dl>
      </section>

      <section class="card">
        <h2>Delivery</h2>
        <address>
          <b>{{ order.customer.name }}</b><br />
          {{ order.address.line1 }}<br />
          <template v-if="order.address.line2">{{ order.address.line2 }}<br /></template>
          {{ order.address.city }}, {{ order.address.state }} {{ order.address.pincode }}<br />
          +91 {{ order.customer.phone }}
        </address>

        <ol class="timeline">
          <li class="on"><b>Order placed</b><small>{{ when }}</small></li>
          <li><b>Packed with care</b><small>Within 24 hours</small></li>
          <li><b>Shipped</b><small>Tracking link by email</small></li>
          <li><b>Delivered</b><small>3–6 business days</small></li>
        </ol>

        <p class="pay-ref" v-if="order.razorpayPaymentId">Payment reference <code>{{ order.razorpayPaymentId }}</code></p>
      </section>
    </div>

    <div class="actions">
      <NuxtLink to="/shop" class="btn btn--accent">Continue shopping <AppIcon name="arrow" class="arrow" style="width:18px" /></NuxtLink>
      <button class="btn btn--ghost" @click="print">Print receipt</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { money } = useShop()
const { data, error } = await useFetch<Omit<Order, 'razorpayOrderId' | 'syncError' | 'dbId'>>(`/api/orders/${route.params.number}`, { key: `order-${route.params.number}` })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Order not found', fatal: true })
const order = computed(() => data.value!)

useHead({ title: () => `Order ${order.value.number} · The Graceful Glamourr` })

const firstName = computed(() => order.value.customer.name.split(' ')[0])
const when = computed(() => new Date(order.value.paidAt ?? order.value.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }))
const print = () => window.print()
</script>

<style scoped>
.done { padding-block: var(--space-l) var(--space-xl); }

.hero { position: relative; display: grid; justify-items: center; gap: 12px; text-align: center; margin-bottom: var(--space-l); }
.hero h1 { font-size: var(--step-4); letter-spacing: -0.04em; line-height: 1.05; }
.hero p { max-width: 52ch; color: var(--ink-2); }
.demo { padding: 4px 12px; border-radius: var(--radius-pill); background: oklch(95% 0.05 85); color: oklch(40% 0.07 70) !important; font-size: var(--step--1); }

.tick { width: 88px; fill: none; stroke: var(--accent); stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; }
.tick circle { stroke: color-mix(in oklch, var(--accent) 30%, transparent); }
.tick circle, .tick path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 700ms var(--ease-out) forwards; }
.tick path { stroke-width: 5; animation-delay: 400ms; }
@keyframes draw { to { stroke-dashoffset: 0; } }

.petal {
  position: absolute;
  top: 44px;
  left: 50%;
  width: 10px;
  height: 14px;
  border-radius: 60% 0;
  background: var(--accent-2);
  opacity: 0;
  animation: burst 1.1s var(--ease-expo) calc(650ms + var(--t)) forwards;
}
.petal:nth-child(3n) { background: var(--accent); }
.petal:nth-child(4n) { background: var(--gold); }
@keyframes burst {
  0% { opacity: 1; transform: rotate(var(--a)) translateY(0) scale(0.4); }
  70% { opacity: 1; }
  100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--d) * -1)) rotate(180deg) scale(1); }
}

.grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: var(--space-m); align-items: start; }
.card { padding: var(--space-m); border-radius: var(--radius-l); background: var(--surface-2); }
.card h2 { font-size: var(--step-1); margin-bottom: 18px; }
.lines { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
.lines li { display: grid; grid-template-columns: 64px 1fr auto; gap: 14px; align-items: center; }
.lines__pic { position: relative; }
.lines__pic :deep(img) { border-radius: 12px; }
.lines__qty { position: absolute; top: -7px; right: -7px; display: grid; place-items: center; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; background: var(--ink); color: var(--bg); font-size: 12px; font-weight: 600; }
.lines__info { display: grid; }
.lines__info a { font-weight: 500; }
.lines__info small { color: var(--mute); }
.totals { margin: 20px 0 0; padding-top: 16px; border-top: 1px solid var(--line); display: grid; gap: 8px; }
.totals div { display: flex; justify-content: space-between; }
.totals dt { color: var(--ink-2); }
.totals dd { margin: 0; }
.totals__grand { font-size: var(--step-1); font-weight: 600; }
.totals__grand dt { color: var(--ink); }

address { font-style: normal; line-height: 1.7; color: var(--ink-2); }
address b { color: var(--ink); }

.timeline { list-style: none; margin: 24px 0 0; padding: 0; display: grid; gap: 18px; }
.timeline li { position: relative; display: grid; padding-left: 30px; }
.timeline li::before { content: ''; position: absolute; left: 0; top: 4px; width: 14px; height: 14px; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--line); background: var(--bg); }
.timeline li:not(:last-child)::after { content: ''; position: absolute; left: 6px; top: 22px; bottom: -14px; width: 2px; background: var(--line); }
.timeline li.on::before { background: var(--accent); box-shadow: 0 0 0 5px color-mix(in oklch, var(--accent) 20%, transparent); }
.timeline small { color: var(--mute); }
.pay-ref { margin-top: 20px; color: var(--mute); font-size: var(--step--1); }
.pay-ref code { padding: 2px 6px; border-radius: 6px; background: var(--bg); color: var(--ink); }

.actions { display: flex; justify-content: center; gap: 12px; margin-top: var(--space-l); }

@media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
@media print {
  .actions, .petal { display: none; }
}
</style>
