// Utilidades de teste: montam cenas sem passar pelo fluxo inteiro.
import { aplicar, criarPartida } from '../../src/motor'
import type { Acao, CartaInst, Estado, Lado } from '../../src/motor'
import { PERSONAGENS } from '../../src/motor/dados'

/** 12 personagens sem habilidade relevante para encher deck. */
export const DECK_NEUTRO = ['alvida', 'oars', 'luffy', 'sanji', 'zoro', 'nami', 'usopp', 'brook', 'franky', 'robin', 'jinbe', 'ace']

export function partida(op: { seed?: number; locais?: string[]; decks?: [string[], string[]] } = {}): Estado {
  return criarPartida({
    seed: op.seed ?? 1,
    decks: op.decks ?? [Array(12).fill('alvida'), Array(12).fill('alvida')],
    locais: op.locais ?? ['ruinas', 'ruinas', 'ruinas'],
    semEmbaralhar: true,
  })
}

let contador = 1000
/** Cria uma carta direto na mão (teste). */
export function naMao(e: Estado, lado: Lado, cartaId: string): string {
  const uid = `t${contador++}`
  e.cartas[uid] = base(uid, cartaId, lado, 'mao')
  e.jogadores[lado].mao.push(uid)
  return uid
}

/** Cria uma carta já revelada no campo (teste). */
export function noCampo(e: Estado, lado: Lado, cartaId: string, local: number): string {
  const uid = `t${contador++}`
  e.cartas[uid] = { ...base(uid, cartaId, lado, 'campo'), local, revelada: true, ordem: e.proximaOrdem++ }
  return uid
}

/** Cria uma carta no topo do deck (teste). */
export function noDeck(e: Estado, lado: Lado, cartaId: string): string {
  const uid = `t${contador++}`
  e.cartas[uid] = base(uid, cartaId, lado, 'deck')
  e.jogadores[lado].deck.unshift(uid)
  return uid
}

function base(uid: string, cartaId: string, dono: Lado, zona: CartaInst['zona']): CartaInst {
  return {
    uid, cartaId, dono, zona, local: null, ordem: 0, revelada: false, oculta: false, anulada: false,
    mods: [], custoMod: 0, custoFixo: null, saida: null, turnoJogada: null, arte: 0,
  }
}

/** Aplica ações em sequência. */
export function acoes(e: Estado, ...lista: Acao[]): Estado {
  return lista.reduce(aplicar, e)
}

/** Joga cartas (lado 0 e lado 1) e confirma o turno dos dois. */
export function turno(e: Estado, j0: [string, number][] = [], j1: [string, number][] = []): Estado {
  let s = e
  for (const [uid, local] of j0) s = aplicar(s, { tipo: 'jogar', jogador: 0, uid, local })
  for (const [uid, local] of j1) s = aplicar(s, { tipo: 'jogar', jogador: 1, uid, local })
  s = aplicar(s, { tipo: 'confirmar', jogador: 0 })
  return aplicar(s, { tipo: 'confirmar', jogador: 1 })
}

/** Dá energia sobrando para o turno atual (teste). */
export function energia(e: Estado, valor = 99): Estado {
  e.jogadores[0].energia = valor
  e.jogadores[1].energia = valor
  return e
}

/** Pula até o turno `n` sem jogar nada. */
export function ateTurno(e: Estado, n: number): Estado {
  let s = e
  while (s.turno < n) s = turno(s)
  return s
}

export const zona = (e: Estado, uid: string) => e.cartas[uid]!.zona
export { PERSONAGENS }
