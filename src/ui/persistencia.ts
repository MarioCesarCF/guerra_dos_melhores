// Guarda a partida em andamento no localStorage para retomar depois de recarregar.
import { retomar } from './sessao'
import type { Sessao } from './sessao'

const CHAVE = 'gdm.sessao'
const VERSAO = 2

type Guardado = { versao: number; sessao: Sessao }

export function salvar(s: Sessao, armazem: Pick<Storage, 'setItem' | 'removeItem'> = localStorage): void {
  try {
    if (s.fase === 'fim') return armazem.removeItem(CHAVE)
    const g: Guardado = { versao: VERSAO, sessao: { ...s, antes: null, quadros: [] } }
    armazem.setItem(CHAVE, JSON.stringify(g))
  } catch {
    /* sem espaço ou modo privado: segue sem salvar */
  }
}

export function ler(armazem: Pick<Storage, 'getItem' | 'removeItem'> = localStorage): Sessao | null {
  try {
    const bruto = armazem.getItem(CHAVE)
    if (!bruto) return null
    const g = JSON.parse(bruto) as Guardado
    if (g.versao !== VERSAO || !g.sessao?.estado) {
      armazem.removeItem(CHAVE)
      return null
    }
    return retomar(g.sessao)
  } catch {
    return null
  }
}

export function apagar(armazem: Pick<Storage, 'removeItem'> = localStorage): void {
  try {
    armazem.removeItem(CHAVE)
  } catch {
    /* ignora */
  }
}
