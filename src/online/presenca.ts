// Quem está com o app aberto na sala, com a hora do servidor.
import { goOffline, goOnline, onDisconnect, onValue, ref, serverTimestamp, set } from 'firebase/database'
import type { Lado } from '../motor'
import type { Conexao } from './firebase'

const agora = (online: boolean) => ({ online, em: serverTimestamp() })

/**
 * Marca este aparelho como presente e avisa quando a conexão cai ou volta. A função devolvida para de
 * marcar e deixa o jogador como ausente.
 */
export function manterPresenca(c: Conexao, codigo: string, eu: Lado, aoConectar: (conectado: boolean) => void): () => Promise<void> {
  const minha = ref(c.db, `salas/${codigo}/presenca/${eu}`)
  let conectado = false
  let ativa = true
  const ignorar = () => {} // sala já apagada

  const marcar = async () => {
    await onDisconnect(minha).set(agora(false))
    if (ativa) await set(minha, agora(true))
  }

  const pararConexao = onValue(ref(c.db, '.info/connected'), (f) => {
    conectado = f.val() === true
    aoConectar(conectado)
    if (conectado) marcar().catch(ignorar)
  })
  // o servidor pode registrar a queda da conexão antiga depois que a nova já entrou (ou outra aba fechou)
  const pararMinha = onValue(
    ref(c.db, `salas/${codigo}/presenca/${eu}/online`),
    (f) => {
      if (conectado && ativa && f.val() === false) marcar().catch(ignorar)
    },
    ignorar,
  )

  return async () => {
    ativa = false
    pararConexao()
    pararMinha()
    if (!conectado) return
    await onDisconnect(minha).cancel().catch(ignorar)
    await set(minha, agora(false)).catch(ignorar)
  }
}

/**
 * Depois de um tempo com a tela bloqueada, a conexão costuma estar morta sem que o app perceba. Refaz a
 * conexão ao voltar, em vez de esperar o tempo limite dela.
 */
export function reconectarAoVoltar(c: Conexao): () => void {
  let saiu = 0
  const mudou = () => {
    if (document.visibilityState === 'hidden') saiu = Date.now()
    else if (saiu && Date.now() - saiu > 20_000) {
      goOffline(c.db)
      goOnline(c.db)
    }
  }
  document.addEventListener('visibilitychange', mudou)
  return () => document.removeEventListener('visibilitychange', mudou)
}

/** Diferença entre a hora do servidor e a do aparelho, em ms. */
export function observarDiferenca(c: Conexao, aoMudar: (ms: number) => void): () => void {
  return onValue(ref(c.db, '.info/serverTimeOffset'), (f) => aoMudar((f.val() as number | null) ?? 0))
}
