import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'injectManifest',
      srcDir: 'src/sw',
      filename: 'sw.ts',
      injectManifest: { injectionPoint: undefined },
      manifest: {
        name: 'Vistoria Técnica',
        short_name: 'Vistoria',
        theme_color: '#3880ff',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          { src: '/assets/icon/favicon.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})
