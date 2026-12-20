// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  srcDir: '.',
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'The Graceful Glamourr',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'claude:search', content: 'Storefront design concept for The Graceful Glamourr, a worldwide beauty shop. Browse and filter sample products, open product pages, save favourites and fill a shopping bag. Rose pink and blush with serif headings.' }
      ],
      link: [
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Marcellus&family=Cormorant+Garamond:wght@400;500&family=Jost:wght@300;400;500&display=swap' }
      ]
    }
  }
})
