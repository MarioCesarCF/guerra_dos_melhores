// Decks para a partida local. A montagem de verdade (e salvar) é da Fase 5.
import { proximo } from '../motor/rng'
import { PERSONAGENS } from '../motor/dados'
import { TAMANHO_DECK } from '../motor'

export { TAMANHO_DECK }

export type DeckPronto = { nome: string; cartas: string[] }

/** Decks fixos de teste (combos da família). Lista a ser preenchida. */
export const DECKS_FIXOS: DeckPronto[] = []

/** Sorteia 12 personagens distintos, de forma determinística pela seed. */
export function sortearDeck(seed: number): string[] {
  const a = [...PERSONAGENS]
  let s = seed | 0
  for (let i = a.length - 1; i > 0; i--) {
    const [v, prox] = proximo(s)
    s = prox
    const j = Math.floor(v * (i + 1))
    ;[a[i], a[j]] = [a[j] as string, a[i] as string]
  }
  return a.slice(0, TAMANHO_DECK)
}

/** Motivo pelo qual o deck não vale, ou null. */
export function motivoDeckInvalido(cartas: string[]): string | null {
  if (cartas.length !== TAMANHO_DECK) return `o deck precisa de ${TAMANHO_DECK} cartas`
  if (new Set(cartas).size !== cartas.length) return 'o deck tem cartas repetidas'
  const validos = new Set(PERSONAGENS)
  const ruim = cartas.find((id) => !validos.has(id))
  return ruim ? `${ruim} não pode entrar no deck` : null
}

/** Deck fixo (índice em `DECKS_FIXOS`) ou sorteado pela seed. */
export type EscolhaDeck = { fixo: number | null; seed: number }

export const novaSeed = () => (Math.random() * 2 ** 31) | 0
export const deckSorteado = (): EscolhaDeck => ({ fixo: null, seed: novaSeed() })
export const cartasDo = (d: EscolhaDeck): string[] => (d.fixo === null ? sortearDeck(d.seed) : DECKS_FIXOS[d.fixo]!.cartas)
