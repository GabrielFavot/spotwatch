// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  typescript: {
    strict: true,
  },
  runtimeConfig: {
    redisUrl: 'redis://localhost:6379',
    public: {
      hostname: 'http://localhost:3000',
    },
    spotify: {
      redirectUri: '/api/auth/callback',
      clientId: '',
      clientSecret: '',
      refreshToken: '',
    },
  },

  app: {
    head: {
      title: 'Spotify Grid',
      link: [{ rel: 'icon', type: 'ico', href: '/favicon.ico' }],
    },
  },

  nitro: {
    preset: 'node-server',
    experimental: {
      tasks: true,
    },
    // Spotify's recently-played endpoint only exposes the last 50 plays, so
    // refreshing only when /api/me/history is hit loses tracks whenever nobody
    // visits for a while. Requires a long-running server (node-server preset).
    scheduledTasks: {
      '*/15 * * * *': ['history:refresh'],
    },
    devStorage: {
      cache: {
        driver: 'memory',
      },
    },
    storage: {
      cache: {
        driver: 'memory',
      },
    },
    routeRules: {
      '/api/me/history': { cache: { maxAge: 30, swr: true } },
    },
  },

  modules: ['nuxt-icon', '@nuxtjs/tailwindcss', '@nuxt/eslint', '@vueuse/nuxt'],
  eslint: {
    config: {
      stylistic: true,
    },
  },
});
