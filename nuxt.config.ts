
// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',

  devtools: {
    enabled: true
  },

  // Netlify deployment integration
  modules: ['@netlify/nuxt'],

  // Dev only: this project has no edge functions, and their local emulator crashes the dev server
  netlify: {
    edgeFunctions: { enabled: false }
  },

  srcDir: '.',

  css: ['~/assets/css/main.css'],

  // Supabase and Razorpay configuration
  runtimeConfig: {
    // Private server-side secrets
    supabaseSecretKey: '',
    razorpayKeySecret: '',

    // Public configuration
    public: {
      supabaseUrl: '',
      supabasePublishableKey: '',
      razorpayKeyId: ''
    }
  },

  // Native View Transitions API
  experimental: {
    viewTransition: true
  },

  app: {
    head: {
      title: 'The Graceful Glamourr',

      htmlAttrs: {
        lang: 'en'
      },

      meta: [
        { charset: 'utf-8' },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1, viewport-fit=cover'
        },
        {
          name: 'theme-color',
          content: '#ffffff'
        },
        {
          name: 'claude:search',
          content: 'Storefront design concept for The Graceful Glamourr, a worldwide beauty shop. Browse and filter sample products, open product pages, save favourites and fill a shopping bag. Rose pink and blush with serif headings.'
        }
      ],

      // Set theme before first paint
      script: [
        {
          innerHTML: "try{var d=document.documentElement,t=localStorage.getItem('gg_theme')||'light';d.dataset.theme=t;if(!sessionStorage.getItem('gg_intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.dataset.intro='on'}catch(e){}",
          tagPosition: 'head'
        }
      ],

      link: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com'
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: ''
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap'
        }
      ]
    }
  }
})
