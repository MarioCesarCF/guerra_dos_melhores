import type { Carta, CartaDeJogo, CartaLocal } from '../dados/tipos'
import dados from '../dados/cartas.json'

const CARTAS = dados as Carta[]
const PORID: Record<string, Carta> = Object.fromEntries(CARTAS.map((c) => [c.id, c]))

export function carta(id: string): Carta {
  const c = PORID[id]
  if (!c) throw new Error(`carta desconhecida: ${id}`)
  return c
}

export function cartaDeJogo(id: string): CartaDeJogo {
  const c = carta(id)
  if (c.tipo === 'local') throw new Error(`${id} é um local`)
  return c
}

export function cartaLocal(id: string): CartaLocal {
  const c = carta(id)
  if (c.tipo !== 'local') throw new Error(`${id} não é um local`)
  return c
}

export const PERSONAGENS = CARTAS.filter((c) => c.tipo === 'personagem').map((c) => c.id)
/** Locais que podem ser sorteados (Ruínas só aparece quando um local é destruído). */
export const LOCAIS_SORTEAVEIS = CARTAS.filter((c) => c.tipo === 'local' && c.id !== 'ruinas').map((c) => c.id)
