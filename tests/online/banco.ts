// Imita o que o Realtime Database devolve: sem listas vazias nem null, e chaves numéricas em lista.
import type { AcaoOnline, Sala } from '../../src/online/tipos'
import { acaoParaTexto, deckParaTexto } from '../../src/online/tipos'
import type { Envio } from '../../src/online/sessao'
import { sortearDeck } from '../../src/dados/decks'
import type { Lado } from '../../src/motor'

export const VERSAO = 'v1'

function comoNoBanco(v: unknown): unknown {
  if (typeof v !== 'object' || v === null) return v ?? undefined
  const pares = Object.entries(v)
    .map(([k, x]) => [k, comoNoBanco(x)] as const)
    .filter(([, x]) => x !== undefined)
  if (pares.length === 0) return undefined
  const maior = Math.max(...pares.map(([k]) => (/^\d+$/.test(k) ? Number(k) : Infinity)))
  if (maior < pares.length * 2) {
    const lista: unknown[] = Array(maior + 1).fill(null)
    for (const [k, x] of pares) lista[Number(k)] = x
    return lista
  }
  return Object.fromEntries(pares)
}

/** Grava em `caminho` (ex.: `partidas/1/seed`) e devolve a sala como o banco a entregaria. */
export function gravar(sala: Sala, caminho: string, valor: unknown): Sala {
  const raiz = structuredClone(sala) as unknown as Record<string, unknown>
  const chaves = caminho.split('/')
  let no = raiz
  for (const k of chaves.slice(0, -1)) no = (no[k] ??= {}) as Record<string, unknown>
  no[chaves.at(-1)!] = valor
  return comoNoBanco(raiz) as Sala
}

export const enviar = (s: Sala, lado: Lado, e: Envio): Sala =>
  gravar(s, `partidas/${e.partida}/acoes/${e.passo}/${lado}`, acaoParaTexto(e.acao))

export const agir = (s: Sala, passo: number, lado: Lado, acao: AcaoOnline): Sala => enviar(s, lado, { partida: 1, passo, acao })

export const TURNO_VAZIO: AcaoOnline = { t: 'turno', jogadas: [] }

export function salaSozinha(): Sala {
  return { criadaEm: 1, versaoMotor: VERSAO, jogadores: { 0: { uid: 'a', apelido: 'Ana', verso: 'merry' } } }
}

export function comDecks(sala: Sala, n: number, seed: number, decks?: [string[], string[]]): Sala {
  let s = gravar(sala, `partidas/${n}/seed`, seed)
  s = gravar(s, `partidas/${n}/decks/0`, deckParaTexto(decks?.[0] ?? sortearDeck(seed)))
  return gravar(s, `partidas/${n}/decks/1`, deckParaTexto(decks?.[1] ?? sortearDeck(seed + 100)))
}

export function salaPronta(seed = 1, decks?: [string[], string[]]): Sala {
  return comDecks(gravar(salaSozinha(), 'jogadores/1', { uid: 'b', apelido: 'Beto', verso: 'caveira' }), 1, seed, decks)
}
