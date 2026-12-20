// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  srcDir: '.',
  css: ['~/assets/css/main.css'],

  // Supabase product API (server-side). Override with NUXT_SUPABASE_URL / NUXT_SUPABASE_KEY.
  // The publishable key is safe to ship; never put the sb_secret_ key here.
  runtimeConfig: {
    supabaseUrl: 'https://tqkijbzcjeljcjtsnsqx.supabase.co',
    supabaseKey: 'sb_publishable_C6G9oADIjPxly8z22F7MAg_ddcVACse',
    // Secret key (server only, from .env NUXT_SUPABASE_SECRET_KEY): saves paid orders
    // into the admin portal's tables. Without it, orders stay in server memory.
    supabaseSecretKey: '',
    // Razorpay: leave empty for demo mode (simulated payments). Set them in .env:
    //   NUXT_RAZORPAY_KEY_ID=rzp_test_xxx  NUXT_RAZORPAY_KEY_SECRET=xxx
    // The secret stays on the server; only the key id is sent to the browser.
    razorpayKeyId: '',
    razorpayKeySecret: ''
  },

  // Native View Transitions API: pages cross-fade, and elements that share a
  // `view-transition-name` (the product image) morph between pages.
  experimental: {
    viewTransition: true
  },

  app: {
    head: {
      title: 'The Graceful Glamourr',
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#ffffff' },
        { name: 'claude:search', content: 'Storefront design concept for The Graceful Glamourr, a worldwide beauty shop. Browse and filter sample products, open product pages, save favourites and fill a shopping bag. Rose pink and blush with serif headings.' }
      ],
      // set the theme before first paint so dark-mode users never see a white flash
      script: [
        {
          // also arm the first-visit intro (once per session, never for reduced motion)
          innerHTML: "try{var d=document.documentElement,t=localStorage.getItem('gg_theme')||'light';d.dataset.theme=t;if(!sessionStorage.getItem('gg_intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.dataset.intro='on'}catch(e){}",
          tagPosition: 'head'
        }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap' }
      ]
    }
  }
})
