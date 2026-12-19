import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serve o app em https://<usuario>.github.io/guerra_dos_melhores/
export default defineConfig({
  base: '/guerra_dos_melhores/',
  plugins: [react()],
})
