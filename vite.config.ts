import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { versaoMotor } from './scripts/versao-motor.ts'

// GitHub Pages serve o app em https://<usuario>.github.io/guerra_dos_melhores/
const base = '/guerra_dos_melhores/'

export default defineConfig({
  base,
  define: { __VERSAO_MOTOR__: JSON.stringify(versaoMotor()) },
  // os testes das Security Rules precisam do emulador do Firebase e rodam à parte
  test: { exclude: [...configDefaults.exclude, 'tests/regras/**'] },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'Guerra dos Melhores',
        short_name: 'Guerra',
        description: 'Jogo de cartas da família, tema One Piece.',
        lang: 'pt-BR',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#14213d',
        theme_color: '#14213d',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,webp,svg,wav}'] },
    }),
  ],
})
