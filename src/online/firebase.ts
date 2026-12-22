// Conexão com o Firebase. Só o online importa este arquivo, e sob demanda: o modo local não o baixa.
import { initializeApp } from 'firebase/app'
import {
  browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth, signInAnonymously, signOut,
} from 'firebase/auth'
import { connectDatabaseEmulator, getDatabase } from 'firebase/database'
import type { Database } from 'firebase/database'

// Não é segredo: identifica o projeto e vai dentro do app. Quem protege os dados é `database.rules.json`.
const CONFIG = {
  apiKey: 'AIzaSyD-YFsauYrQT4RUmtc_ub-toR7P_mabf7Y',
  authDomain: 'guerra-dos-melhores.firebaseapp.com',
  databaseURL: 'https://guerra-dos-melhores-default-rtdb.firebaseio.com',
  projectId: 'guerra-dos-melhores',
  appId: '1:840862107938:web:34002ff0c99adc7b11fd7b',
}

export type Conexao = { db: Database; uid: string }

// `npm run dev:emulador`: usa o emulador local (`npm run emulador`) em vez do projeto de verdade
const EMULADOR = import.meta.env.DEV && import.meta.env.MODE === 'emulador'
// o emulador só aplica `database.rules.json` ao banco deste projeto; qualquer outro nome nasce sem regras
const CONFIG_EMULADOR = { ...CONFIG, projectId: 'demo-guerra', databaseURL: 'https://demo-guerra-default-rtdb.firebaseio.com' }

function iniciar() {
  const app = initializeApp(EMULADOR ? CONFIG_EMULADOR : CONFIG)
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })
  const db = getDatabase(app)
  if (EMULADOR) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectDatabaseEmulator(db, '127.0.0.1', 9000)
  }
  return { auth, db }
}

let servicos: ReturnType<typeof iniciar> | null = null

/** O mesmo aparelho recebe sempre o mesmo uid. Se falhar (sem internet), dá para chamar de novo. */
export async function conectar(): Promise<Conexao> {
  servicos ??= iniciar()
  const { auth, db } = servicos
  await auth.authStateReady()
  if (auth.currentUser) {
    try {
      await auth.currentUser.getIdToken(true)
    } catch (err) {
      if ((err as { code?: string }).code === 'auth/network-request-failed') throw err
      await signOut(auth) // o login salvo não existe mais no Firebase: entra como novo
    }
  }
  const usuario = auth.currentUser ?? (await signInAnonymously(auth)).user
  return { db, uid: usuario.uid }
}
