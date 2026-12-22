// Testes das Security Rules: rodam dentro do emulador do Firebase (`npm run test:regras`, precisa de Java).
import { defineConfig } from 'vitest/config'

export default defineConfig({ test: { include: ['tests/regras/**/*.test.ts'], testTimeout: 15_000 } })
