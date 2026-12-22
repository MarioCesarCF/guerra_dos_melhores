// Forma da sala no Realtime Database.
//
// O banco apaga listas vazias e `null`, e devolve chaves numéricas ora como objeto, ora como lista com
// buracos. Por isso decks e ações vão como texto JSON, e o resto é lido sempre por índice (`x?.[n]`),
// nunca por Object.keys.
import { motivoDeckInvalido } from '../dados/decks'
import type { Jogada, Lado } from '../motor'
import type { Verso } from '../ui/sessao'

export type Par<T> = { 0?: T | null; 1?: T | null }

export type JogadorSala = { uid: string; apelido: string; verso: Verso }
export type Presenca = { online: boolean; em: number }

export type MotivoEncerramento = 'ausencia' | 'versao'

export type Partida = {
  /** gravada pelo jogador 0 */
  seed?: number | null
  decks?: Par<string> | null
  /** passo (a partir de 1) → ação de cada lado */
  acoes?: Record<number, Par<string> | null | undefined> | null
  desistencia?: Par<true> | null
  encerrada?: { por: Lado; motivo: MotivoEncerramento } | null
}

export type Sala = {
  criadaEm: number
  versaoMotor: string
  jogadores: Par<JogadorSala>
  presenca?: Par<Presenca> | null
  saiu?: Par<true> | null
  /** numeradas a partir de 1; a revanche é a seguinte */
  partidas?: Record<number, Partida | null | undefined> | null
}

export type AcaoOnline = { t: 'turno'; jogadas: Jogada[] } | { t: 'escolha'; uids: string[] }

export const acaoParaTexto = (a: AcaoOnline): string => JSON.stringify(a)

const ehTexto = (v: unknown): v is string => typeof v === 'string'

function ehJogada(v: unknown): v is Jogada {
  if (typeof v !== 'object' || v === null) return false
  const j = v as Record<string, unknown>
  return (j.tipo === 'jogar' || j.tipo === 'mover') && ehTexto(j.uid) && Number.isInteger(j.local)
}

/** Lança Error se o texto não for uma ação bem formada. */
export function acaoDeTexto(texto: string): AcaoOnline {
  const a = JSON.parse(texto) as Record<string, unknown> | null
  if (a?.t === 'turno' && Array.isArray(a.jogadas) && a.jogadas.every(ehJogada)) return { t: 'turno', jogadas: a.jogadas }
  if (a?.t === 'escolha' && Array.isArray(a.uids) && a.uids.every(ehTexto)) return { t: 'escolha', uids: a.uids }
  throw new Error('ação mal formada')
}

export const deckParaTexto = (cartas: string[]): string => JSON.stringify(cartas)

export function deckDeTexto(texto: string): string[] {
  const d = JSON.parse(texto) as unknown
  if (!Array.isArray(d) || !d.every(ehTexto)) throw new Error('deck mal formado')
  const motivo = motivoDeckInvalido(d)
  if (motivo) throw new Error(motivo)
  return d
}
