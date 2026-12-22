export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  future: {
    compatibilityVersion: 4
  },
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {}
    }
  },
  typescript: {
    strict: true,
    typeCheck: false,
    tsConfig: {
      compilerOptions: {
        typeRoots: ['../node_modules/@types']
      }
    }
  },
  app: {
    head: {
      title: 'Precision Studio Lab — Visualização 3D Industrial',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        {
          name: 'description',
          content: 'Laboratório gráfico modular Three.js WebGL2 para calibração de iluminação, materiais metálicos e geometria industrial.'
        }
      ]
    }
  },
  vite: {
    build: {
      chunkSizeWarningLimit: 900
    }
  }
})
