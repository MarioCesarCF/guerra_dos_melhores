// Refaz a partida a partir da seed, dos decks e das ações. Os dois celulares rodam isto e chegam ao
// mesmo estado, porque o motor é determinístico e a ordem é sempre lado 0, depois lado 1.
import { aplicar, aplicarComQuadros, criarPartida } from '../motor'
import type { Acao, Estado, Lado } from '../motor'
import { acaoDeTexto, deckDeTexto } from './tipos'
import type { AcaoOnline, Partida } from './tipos'

/** Os dados da sala não formam uma partida válida (versões diferentes ou dado corrompido). */
export class ErroDeReplay extends Error {}

export type Replay = {
  /** depois do último passo completo; não inclui a ação de quem já confirmou o passo atual */
  estado: Estado
  /** passo que ainda espera ação (a partir de 1) */
  passo: number
  /** quem ainda precisa agir no passo atual; vazio se a partida acabou ou se parou em `ate` */
  faltam: Lado[]
  /** ações já gravadas no passo atual, por lado */
  confirmadas: Partial<Record<Lado, AcaoOnline>>
  /** estado antes do último passo completo e os quadros dele, para a revelação */
  antes: Estado | null
  quadros: Estado[]
}

const LADOS: Lado[] = [0, 1]

/** Os dois decks e a seed já estão na sala. */
export function pronta(p: Partida | null | undefined): p is Partida {
  return typeof p?.seed === 'number' && !!p.decks?.[0] && !!p.decks[1]
}

/** Quem age no passo atual: o dono da escolha pendente ou os dois. */
const quemAge = (e: Estado): Lado[] => (e.resultado ? [] : e.aguardando ? [e.aguardando.jogador] : LADOS)

export function paraAcoes(e: Estado, lado: Lado, a: AcaoOnline): Acao[] {
  if ((a.t === 'escolha') !== !!e.aguardando) throw new Error('ação fora de hora')
  if (a.t === 'escolha') return [{ tipo: 'escolher', jogador: lado, uids: a.uids }]
  return [...a.jogadas.map((j): Acao => ({ ...j, jogador: lado })), { tipo: 'confirmar', jogador: lado }]
}

type Feito = { chave: string; estado: Estado; antes: Estado | null; quadros: Estado[] }

/**
 * Passos já calculados da última partida: a tela consulta a cada carta movida, e refazer tudo pesaria no
 * celular. A chave de cada passo inclui o texto de todos os anteriores, então dado diferente recalcula.
 */
let memoria: Feito[] = []

export function esquecer(): void {
  memoria = []
}

function lembrar(i: number, chave: string, calcular: () => Omit<Feito, 'chave'>): Feito {
  const feito = memoria[i]
  if (feito?.chave === chave) return feito
  const novo = { chave, ...calcular() }
  memoria = [...memoria.slice(0, i), novo]
  return novo
}

/** `ate`: último passo a refazer (para mostrar as revelações uma a uma). */
export function refazer(p: Partida, ate = Infinity): Replay {
  if (!pronta(p)) throw new ErroDeReplay('partida ainda não começou')
  let passo = 1
  try {
    const [d0, d1] = [p.decks![0]!, p.decks![1]!]
    let feito = lembrar(0, JSON.stringify([p.seed, d0, d1]), () => ({
      estado: criarPartida({ seed: p.seed!, decks: [deckDeTexto(d0), deckDeTexto(d1)] }), antes: null, quadros: [],
    }))
    for (; passo <= ate; passo++) {
      const { estado, antes, quadros } = feito
      const agem = quemAge(estado)
      const textos = p.acoes?.[passo]
      const faltam = agem.filter((l) => !textos?.[l])
      if (agem.length === 0 || faltam.length > 0) {
        const confirmadas: Replay['confirmadas'] = {}
        for (const l of agem) if (textos?.[l]) confirmadas[l] = acaoDeTexto(textos[l])
        return { estado, passo, faltam, confirmadas, antes, quadros }
      }
      const doPasso = agem.map((l) => textos![l]!)
      feito = lembrar(passo, feito.chave + JSON.stringify(doPasso), () => {
        const acoes = agem.flatMap((l, i) => paraAcoes(estado, l, acaoDeTexto(doPasso[i]!)))
        const ultima = acoes.pop()!
        const pronto = acoes.reduce(aplicar, estado)
        return { antes: pronto, ...aplicarComQuadros(pronto, ultima) }
      })
    }
    const { estado, antes, quadros } = feito
    return { estado, passo, faltam: [], confirmadas: {}, antes, quadros }
  } catch (err) {
    throw new ErroDeReplay(`passo ${passo}: ${err instanceof Error ? err.message : String(err)}`)
  }
}
