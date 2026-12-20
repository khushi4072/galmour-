<template>
  <!--
    Simulated payment window, used only while no Razorpay keys are set.
    It mirrors the real flow (method → processing → success or failure) so the
    order journey can be built and shown end to end. No real money moves.
  -->
  <Teleport to="body">
    <Transition name="pay">
      <div v-if="open" class="pay-overlay" @click.self="stage === 'choose' && emit('dismiss')">
        <div ref="panel" class="pay" role="dialog" aria-modal="true" aria-labelledby="pay-title">
          <header class="pay__head">
            <div class="pay__brand">
              <span class="pay__logo">G</span>
              <div>
                <b id="pay-title">The Graceful Glamourr</b>
                <small>Order {{ orderNumber }}</small>
              </div>
            </div>
            <span class="pay__badge">Test mode</span>
            <button v-if="stage === 'choose'" class="pay__close" aria-label="Cancel payment" @click="emit('dismiss')"><AppIcon name="close" /></button>
          </header>

          <div class="pay__amount">
            <small>Amount to pay</small>
            <b>{{ money(amount) }}</b>
          </div>

          <Transition name="swap" mode="out-in">
            <div v-if="stage === 'choose'" key="choose" class="pay__body">
              <div class="pay__tabs" role="tablist" aria-label="Payment method">
                <button v-for="m in methods" :key="m.id" role="tab" :aria-selected="method === m.id" :class="{ on: method === m.id }" @click="method = m.id">
                  {{ m.label }}
                </button>
              </div>

              <div v-if="method === 'upi'" class="pay__panel">
                <label class="pay__field"><span>UPI ID</span><input v-model="upi" class="field" inputmode="email" /></label>
                <p class="pay__hint">Use <code>success@razorpay</code> to pay, or press "Simulate failure".</p>
              </div>
              <div v-else-if="method === 'card'" class="pay__panel">
                <label class="pay__field"><span>Card number</span><input class="field" value="4111 1111 1111 1111" inputmode="numeric" /></label>
                <div class="pay__row">
                  <label class="pay__field"><span>Expiry</span><input class="field" value="12 / 30" /></label>
                  <label class="pay__field"><span>CVV</span><input class="field" value="123" inputmode="numeric" /></label>
                </div>
                <p class="pay__hint">A test card is filled in for you.</p>
              </div>
              <div v-else class="pay__panel pay__banks">
                <button v-for="b in banks" :key="b" :class="{ on: bank === b }" @click="bank = b">{{ b }}</button>
              </div>

              <button class="btn btn--accent btn--block pay__go" @click="pay">
                Pay {{ money(amount) }}
              </button>
              <button class="pay__fail" @click="fail">Simulate failure</button>
            </div>

            <div v-else-if="stage === 'processing'" key="processing" class="pay__state">
              <span class="pay__spinner" aria-hidden="true" />
              <b>Processing payment…</b>
              <small>Please don't close this window</small>
            </div>

            <div v-else key="done" class="pay__state">
              <svg class="pay__tick" viewBox="0 0 52 52" aria-hidden="true">
                <circle cx="26" cy="26" r="24" pathLength="1" />
                <path d="M15 27l7 7 15-16" pathLength="1" />
              </svg>
              <b>Payment successful</b>
              <small>Taking you to your order…</small>
            </div>
          </Transition>

          <footer class="pay__foot"><AppIcon name="lock" /> Demo gateway · add your Razorpay keys to take real payments</footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const props = defineProps<{ open: boolean; amount: number; orderNumber: string; razorpayOrderId: string }>()
const emit = defineEmits<{
  success: [payload: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }]
  failure: [reason: string]
  dismiss: []
}>()

const { money } = useShop()
const methods = [{ id: 'upi', label: 'UPI' }, { id: 'card', label: 'Card' }, { id: 'nb', label: 'Netbanking' }] as const
const banks = ['HDFC', 'ICICI', 'SBI', 'Axis', 'Kotak', 'Yes Bank']
const method = ref<'upi' | 'card' | 'nb'>('upi')
const upi = ref('success@razorpay')
const bank = ref('HDFC')
const stage = ref<'choose' | 'processing' | 'done'>('choose')
const panel = ref<HTMLElement | null>(null)

watch(() => props.open, o => { if (o) stage.value = 'choose' })
useOverlay(computed(() => props.open), () => { if (stage.value === 'choose') emit('dismiss') }, panel)

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

const pay = async () => {
  if (method.value === 'upi' && upi.value.trim().toLowerCase().startsWith('failure')) return fail()
  stage.value = 'processing'
  await wait(1600)
  stage.value = 'done'
  await wait(1100)
  emit('success', {
    razorpay_order_id: props.razorpayOrderId,
    razorpay_payment_id: `pay_demo_${Math.random().toString(36).slice(2, 12)}`,
    razorpay_signature: 'demo'
  })
}

const fail = async () => {
  stage.value = 'processing'
  await wait(1200)
  emit('failure', 'The bank declined this test payment.')
}
</script>

<style scoped>
.pay-overlay {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: grid;
  place-items: center;
  padding: 16px;
  background: oklch(15% 0.03 350 / 0.55);
  backdrop-filter: blur(6px);
}
.pay {
  width: min(420px, 100%);
  border-radius: var(--radius-l);
  background: var(--bg);
  box-shadow: var(--shadow-l);
  overflow: hidden;
}
.pay__head {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px;
  background: var(--night);
  color: oklch(97% 0.01 355);
}
.pay__brand { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
.pay__brand small { display: block; color: oklch(80% 0.03 355); font-size: 12px; }
.pay__logo { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: var(--accent); font-weight: 700; }
.pay__badge { padding: 3px 9px; border-radius: var(--radius-pill); background: oklch(80% 0.14 85); color: oklch(25% 0.05 85); font-size: 11px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
.pay__close { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: inherit; }
.pay__close svg { width: 18px; }
.pay__close:hover { background: oklch(100% 0 0 / 0.12); }

.pay__amount { display: flex; justify-content: space-between; align-items: baseline; padding: 16px 20px; border-bottom: 1px solid var(--line); }
.pay__amount small { color: var(--mute); }
.pay__amount b { font-size: var(--step-2); letter-spacing: -0.02em; }

.pay__body { display: grid; gap: 14px; padding: 18px 20px 14px; }
.pay__tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; padding: 4px; border-radius: var(--radius-pill); background: var(--surface-2); }
.pay__tabs button { min-height: 38px; border-radius: var(--radius-pill); font-size: var(--step--1); font-weight: 500; color: var(--ink-2); transition: background-color var(--dur), color var(--dur); }
.pay__tabs button.on { background: var(--bg); color: var(--ink); box-shadow: var(--shadow-s); }
.pay__panel { display: grid; gap: 10px; min-height: 132px; align-content: start; }
.pay__field { display: grid; gap: 6px; font-size: var(--step--1); color: var(--ink-2); }
.pay__row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pay__hint { color: var(--mute); font-size: 12px; }
.pay__hint code { padding: 1px 6px; border-radius: 6px; background: var(--surface-2); color: var(--ink); }
.pay__banks { grid-template-columns: repeat(3, 1fr); }
.pay__banks button { min-height: 52px; border-radius: var(--radius-s); box-shadow: inset 0 0 0 1px var(--line); font-weight: 500; transition: box-shadow var(--dur); }
.pay__banks button.on { box-shadow: inset 0 0 0 2px var(--accent); }
.pay__go { min-height: 52px; }
.pay__fail { justify-self: center; color: var(--mute); font-size: var(--step--1); text-decoration: underline; text-underline-offset: 3px; }
.pay__fail:hover { color: var(--accent); }

.pay__state { display: grid; justify-items: center; gap: 6px; padding: 48px 20px; text-align: center; }
.pay__state small { color: var(--mute); }
.pay__spinner { width: 48px; height: 48px; margin-bottom: 10px; border-radius: 50%; border: 3px solid var(--surface-3); border-top-color: var(--accent); animation: spin 800ms linear infinite; }
@keyframes spin { to { rotate: 1turn; } }
.pay__tick { width: 64px; margin-bottom: 10px; fill: none; stroke: oklch(62% 0.15 150); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.pay__tick circle, .pay__tick path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 600ms var(--ease-out) forwards; }
.pay__tick path { animation-delay: 350ms; }
@keyframes draw { to { stroke-dashoffset: 0; } }

.pay__foot { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 12px; border-top: 1px solid var(--line); color: var(--mute); font-size: 11px; }
.pay__foot svg { width: 12px; }

.pay-enter-active, .pay-leave-active { transition: opacity 300ms var(--ease-out); }
.pay-enter-active .pay, .pay-leave-active .pay { transition: transform 450ms var(--ease-expo), opacity 300ms; }
.pay-enter-from, .pay-leave-to { opacity: 0; }
.pay-enter-from .pay, .pay-leave-to .pay { transform: translateY(30px) scale(0.96); opacity: 0; }
.swap-enter-active, .swap-leave-active { transition: opacity 220ms, transform 300ms var(--ease-expo); }
.swap-enter-from { opacity: 0; transform: translateY(10px); }
.swap-leave-to { opacity: 0; transform: translateY(-10px); }
</style>
