// O que cada evento do motor faz na tela, e o roteiro da revelação. Puro: sem React nem DOM.
import type { Estado, Evento, Lado } from '../motor'
import { capacidade, noLocal } from '../motor/nucleo'
import type { NomeSom } from './som'

/** Efeitos no corpo da carta. `pousa` é a carta que entra na mesa sem evento próprio (jogada virada). */
export type EfeitoCarta = 'vira' | 'balanca' | 'desliza' | 'cresce' | 'gira' | 'pousa'
export type EfeitoSaida = 'destroi' | 'volta'
export type EfeitoLocal = 'vira' | 'desliza' | 'afunda'
type Efeito = EfeitoCarta | EfeitoSaida | 'cai' | 'salta' | 'faixa-vira' | 'troca' | 'afunda' | 'turno' | 'comemora'

/** `efeito: null` = o evento não aparece. `ms` é quanto o passo dura na tela. */
export const ANIMACAO: Record<Evento['t'], { efeito: Efeito | null; ms: number; som: NomeSom | null }> = {
  revelou: { efeito: 'vira', ms: 1000, som: 'virar' },
  ocultou: { efeito: 'balanca', ms: 1000, som: 'abafado' },
  localRevelado: { efeito: 'faixa-vira', ms: 900, som: 'tambor' },
  moveu: { efeito: 'desliza', ms: 900, som: 'vento' },
  trocouLocais: { efeito: 'troca', ms: 1000, som: 'vento' },
  destruiu: { efeito: 'destroi', ms: 1000, som: 'impacto' },
  descartou: { efeito: 'cai', ms: 1000, som: 'caindo' },
  criou: { efeito: 'cresce', ms: 800, som: 'estalo' },
  poder: { efeito: 'salta', ms: 900, som: 'sobe' },
  transformou: { efeito: 'gira', ms: 1000, som: 'brilho' },
  localRemovido: { efeito: 'afunda', ms: 1300, som: 'grave' },
  turno: { efeito: 'turno', ms: 1200, som: 'sino' },
  // o som do fim (vitória, derrota ou empate) toca na tela de fim, que também atende à desistência
  fim: { efeito: 'comemora', ms: 1000, som: null },
  comprou: { efeito: null, ms: 0, som: null },
}

const MINIMO_MS = 750
const MAXIMO_MS = 1500
const INTRO_MS = 1500
/** Enquanto a faixa "Turno N" passa, o resto do passo espera. */
const ATRASO_TURNO_MS = 600
const MAX_SONS = 4

export type Saida = { uid: string; local: number; dono: Lado; vaga: number; linhas: number; efeito: EfeitoSaida }

export type Animacao = {
  antes: Estado
  atraso: number
  cartas: Record<string, EfeitoCarta>
  /** soma do que cada carta ganhou ou perdeu no passo */
  poderes: Record<string, number>
  /** cartas que saíram da mesa, na vaga onde estavam */
  saidas: Saida[]
  /** descarte vem da mão ou do deck: só diz de quem é, nunca qual carta */
  descartes: Lado[]
  locais: Record<number, EfeitoLocal>
}

export type PassoAnimado = {
  estado: Estado
  novos: Evento[]
  anim: Animacao
  ms: number
  intro: boolean
}

const noCampo = (e: Estado, uid: string) => e.cartas[uid]?.zona === 'campo'

/** Compara dois quadros e os eventos entre eles e diz o que animar. */
export function animar(antes: Estado, depois: Estado, novos: Evento[]): Animacao {
  const a: Animacao = {
    antes, cartas: {}, poderes: {}, saidas: [], descartes: [], locais: {},
    atraso: novos.some((ev) => ev.t === 'turno') ? ATRASO_TURNO_MS : 0,
  }
  for (const c of Object.values(depois.cartas)) {
    if (c.zona === 'campo' && !noCampo(antes, c.uid)) a.cartas[c.uid] = 'pousa'
  }
  // se a carta teve mais de um evento, vale o de maior peso
  const peso: EfeitoCarta[] = ['pousa', 'balanca', 'desliza', 'cresce', 'vira', 'gira']
  const marcar = (uid: string, ef: EfeitoCarta) => {
    if (!noCampo(depois, uid)) return
    const atual = a.cartas[uid]
    if (!atual || peso.indexOf(ef) > peso.indexOf(atual)) a.cartas[uid] = ef
  }
  for (const ev of novos) {
    switch (ev.t) {
      case 'revelou': marcar(ev.uid, 'vira'); break
      case 'ocultou': marcar(ev.uid, 'balanca'); break
      case 'moveu': marcar(ev.uid, 'desliza'); break
      case 'criou': marcar(ev.uid, 'cresce'); break
      case 'transformou': marcar(ev.uid, 'gira'); break
      case 'poder': a.poderes[ev.uid] = (a.poderes[ev.uid] ?? 0) + ev.valor; break
      case 'descartou': a.descartes.push(depois.cartas[ev.uid]!.dono); break
      case 'localRevelado': a.locais[ev.local] = 'vira'; break
      case 'localRemovido': a.locais[ev.local] = 'afunda'; break
      case 'trocouLocais':
        a.locais[ev.a] ??= 'desliza'
        a.locais[ev.b] ??= 'desliza'
        break
    }
  }
  const destruidas = new Set(novos.flatMap((ev) => (ev.t === 'destruiu' ? [ev.uid] : [])))
  antes.locais.forEach((l, local) => {
    if (l.removido || a.locais[local] === 'afunda') return // o local inteiro afunda junto
    for (const dono of [0, 1] as Lado[]) {
      const cartas = noLocal(antes, local, dono)
      const linhas = Math.ceil(Math.max(capacidade(antes, local), cartas.length) / 2)
      cartas.forEach((c, vaga) => {
        if (!noCampo(depois, c.uid)) {
          a.saidas.push({ uid: c.uid, local, dono, vaga, linhas, efeito: destruidas.has(c.uid) ? 'destroi' : 'volta' })
        }
      })
    }
  })
  return a
}

/** Um passo do motor começa virando a carta e só depois mostra o efeito dela. */
function soRevelada(antes: Estado, uid: string): Estado {
  const e = structuredClone(antes)
  Object.assign(e.cartas[uid]!, { revelada: true, oculta: false })
  return e
}

/** Roteiro da revelação. Quadros sem evento novo são pulados, menos o primeiro e o último. */
export function montarPassos(antes: Estado, quadros: Estado[]): PassoAnimado[] {
  const passos: PassoAnimado[] = []
  let mostrado = antes
  const incluir = (estado: Estado, novos: Evento[], intro = false) => {
    const anim = animar(mostrado, estado, novos)
    const maior = Math.max(MINIMO_MS, ...novos.map((ev) => ANIMACAO[ev.t].ms))
    passos.push({ estado, novos, anim, intro, ms: intro ? INTRO_MS : Math.min(MAXIMO_MS, anim.atraso + maior) })
    mostrado = estado
  }
  quadros.forEach((q, k) => {
    const novos = q.log.slice((k === 0 ? antes : quadros[k - 1]!).log.length)
    if (k > 0 && novos.length === 0 && k < quadros.length - 1) return
    // o 1º quadro é a mesa com as cartas viradas: vale um aviso antes de revelar (só no fim de turno)
    if (k === 0 && !antes.aguardando && quadros.length > 1) return incluir(q, novos, true)
    const [primeiro, ...resto] = novos
    if (primeiro?.t === 'revelou' && resto.length > 0 && noCampo(mostrado, primeiro.uid)) {
      incluir(soRevelada(mostrado, primeiro.uid), [primeiro])
      return incluir(q, resto)
    }
    incluir(q, novos)
  })
  return passos
}

/** Sons do passo, sem repetir, com o atraso de cada um em segundos. */
export function sonsDoPasso(novos: Evento[], atrasoMs = 0): { som: NomeSom; em: number }[] {
  const lista: { som: NomeSom; em: number }[] = []
  for (const ev of novos) {
    const som = ev.t === 'poder' && ev.valor < 0 ? 'desce' : ANIMACAO[ev.t].som
    if (!som || (ev.t === 'poder' && ev.valor === 0) || lista.some((l) => l.som === som)) continue
    lista.push({ som, em: ev.t === 'turno' ? 0 : atrasoMs / 1000 + lista.length * 0.12 })
  }
  return lista.slice(0, MAX_SONS)
}
