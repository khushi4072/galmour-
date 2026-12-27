<template>
  <footer class="footer">
    <div class="container">
      <!-- newsletter band -->
      <div class="news">
        <div class="news__icon"><AppIcon name="mail" /></div>
        <div class="news__copy">
          <h2>Get 10% off your first order</h2>
          <p>Join our beauty letters for new arrivals, rituals and members-only offers. No spam, ever.</p>
        </div>
        <form class="news__form" @submit.prevent="subscribe">
          <Transition name="fade" mode="out-in">
            <p v-if="done" key="done" class="news__done"><AppIcon name="check" /> You're in! Your code is on its way.</p>
            <div v-else key="form" class="news__row">
              <label class="sr-only" for="news-email">Email address</label>
              <input id="news-email" v-model="email" type="email" placeholder="Enter your email" required />
              <button class="btn btn--accent">Subscribe</button>
            </div>
          </Transition>
        </form>
      </div>

      <!-- link columns -->
      <div class="cols">
        <div class="brand-col">
          <NuxtLink to="/" class="brand">The Graceful <span>Glamourr</span></NuxtLink>
          <p>Worldwide beauty, carefully chosen. Authentic skincare, makeup, fragrance and haircare from around the world.</p>
          <div class="social">
            <a v-for="s in socials" :key="s" href="#" :aria-label="s" @click.prevent><AppIcon :name="s" /></a>
          </div>
        </div>
        <nav v-for="col in columns" :key="col.title" :aria-label="col.title">
          <h3>{{ col.title }}</h3>
          <ul>
            <li v-for="link in col.links" :key="link.label">
              <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
            </li>
          </ul>
        </nav>
      </div>

      <!-- bottom bar -->
      <div class="bottom">
        <p>© 2026 The Graceful Glamourr. Design concept with sample products.</p>
        <div class="pay" aria-label="Payment methods we accept">
          <span v-for="p in payments" :key="p">{{ p }}</span>
        </div>
        <span class="secure"><AppIcon name="lock" /> Secure checkout</span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const email = ref('')
const done = ref(false)
const subscribe = () => { if (email.value) done.value = true }

const socials = ['instagram', 'pinterest', 'youtube', 'facebook'] as const
const payments = ['Visa', 'Mastercard', 'UPI', 'RuPay', 'PayPal']
const columns = [
  { title: 'Shop', links: [
    { label: 'All products', to: '/shop' },
    { label: 'Skincare', to: '/shop?category=skincare' },
    { label: 'Makeup', to: '/shop?category=makeup' },
    { label: 'Fragrance', to: '/shop?category=fragrance' },
    { label: 'Offers', to: '/shop?sale=1' }
  ] },
  { title: 'Help', links: [
    { label: 'Track an order', to: '/' },
    { label: 'Shipping & delivery', to: '/#faq' },
    { label: 'Returns & refunds', to: '/#faq' },
    { label: 'Contact us', to: '/' }
  ] },
  { title: 'Company', links: [
    { label: 'Our story', to: '/' },
    { label: 'Authenticity promise', to: '/' },
    { label: 'Careers', to: '/' },
    { label: 'My account', to: '/account' }
  ] }
]
</script>

<style scoped>
.footer {
  margin-top: var(--space-xl);
  padding-top: var(--space-l);
  border-top: 1px solid var(--line);
  background: var(--surface-2);
}

.news {
  display: grid;
  grid-template-columns: auto 1fr minmax(320px, 440px);
  align-items: center;
  gap: var(--space-m);
  padding: clamp(20px, 3vw, 32px);
  border-radius: var(--radius-l);
  background: var(--bg);
  box-shadow: var(--shadow-s), inset 0 0 0 1px var(--line);
}
.news__icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: color-mix(in oklch, var(--accent) 12%, transparent);
  color: var(--accent);
}
.news__icon svg { width: 26px; }
.news__copy h2 { font-size: var(--step-2); }
.news__copy p { margin-top: 4px; color: var(--mute); font-size: var(--step--1); }
.news__row {
  display: flex;
  gap: 6px;
  padding: 6px;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
  box-shadow: inset 0 0 0 1px var(--line);
  transition: box-shadow var(--dur-fast);
}
.news__row:focus-within { box-shadow: inset 0 0 0 1px var(--accent), 0 0 0 4px color-mix(in oklch, var(--accent) 14%, transparent); }
.news__row input { flex: 1; min-width: 0; padding: 0 14px; border: 0; background: none; outline: none; }
.news__done { display: flex; align-items: center; gap: 8px; min-height: 60px; font-weight: 500; }
.news__done svg { width: 20px; color: var(--accent); }

.cols {
  display: grid;
  grid-template-columns: 1.6fr repeat(3, 1fr);
  gap: var(--space-l);
  padding-block: var(--space-l);
}
.brand { font-family: var(--font-display); font-size: 1.4rem; font-weight: 600; letter-spacing: -0.02em; }
.brand span { color: var(--accent); }
.brand-col p { max-width: 34ch; margin-top: 12px; color: var(--ink-2); font-size: var(--step--1); line-height: 1.7; }
.social { display: flex; gap: 8px; margin-top: 20px; }
.social a {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg);
  box-shadow: inset 0 0 0 1px var(--line);
  transition: background-color var(--dur-fast), color var(--dur-fast), transform var(--dur) var(--ease-spring);
}
.social a:hover { background: var(--ink); color: var(--bg); transform: translateY(-3px); }
.social svg { width: 18px; }

.cols h3 { margin-bottom: 14px; font-size: 13px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--mute); }
.cols ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.cols ul a { font-size: var(--step--1); color: var(--ink-2); transition: color var(--dur-fast); }
.cols ul a:hover { color: var(--accent); }

.bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-block: 20px 28px;
  border-top: 1px solid var(--line);
  font-size: 13px;
  color: var(--mute);
}
.pay { display: flex; flex-wrap: wrap; gap: 6px; }
.pay span {
  padding: 4px 10px;
  border-radius: 6px;
  background: var(--bg);
  box-shadow: inset 0 0 0 1px var(--line);
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-2);
}
.secure { display: inline-flex; align-items: center; gap: 6px; }
.secure svg { width: 15px; }

@media (max-width: 960px) {
  .news { grid-template-columns: auto 1fr; }
  .news__form { grid-column: 1 / -1; }
  .cols { grid-template-columns: repeat(3, 1fr); }
  .brand-col { grid-column: 1 / -1; }
}
@media (max-width: 560px) {
  .news__icon { display: none; }
  .news { grid-template-columns: minmax(0, 1fr); }
  .cols { grid-template-columns: 1fr 1fr; gap: var(--space-m); }
  .bottom { flex-direction: column; align-items: flex-start; }
}
</style>
