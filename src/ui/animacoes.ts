// O que cada evento do motor faz na tela, e o roteiro da revelação. Puro: sem React nem DOM.
import type { Estado, Evento, Lado } from '../motor'
import type { Zona } from '../motor/tipos'
import { capacidade, noLocal } from '../motor/nucleo'
import { GOLPE, GOLPE_MS } from './golpes'
import type { NomeSom } from './som'

/** Efeitos no corpo da carta. `pousa` é a carta que entra na mesa sem evento próprio (jogada virada). */
export type EfeitoCarta = 'vira' | 'balanca' | 'desliza' | 'cresce' | 'gira' | 'pousa'
export type EfeitoLocal = 'vira' | 'desliza' | 'afunda' | 'muda'
/** O que acontece com a carta que aparece grande no centro. */
export type EfeitoPalco = 'destroi' | 'descarta' | 'volta' | 'embaralha' | 'invoca'
type Efeito = EfeitoCarta | EfeitoPalco | 'salta' | 'faixa-vira' | 'troca' | 'afunda' | 'golpe' | 'turno' | 'comemora'

/** `efeito: null` = o evento não aparece. `ms` é quanto o passo dura na tela. */
export const ANIMACAO: Record<Evento['t'], { efeito: Efeito | null; ms: number; som: NomeSom | null }> = {
  revelou: { efeito: 'vira', ms: 1200, som: 'virar' },
  ocultou: { efeito: 'balanca', ms: 1100, som: 'abafado' },
  localRevelado: { efeito: 'faixa-vira', ms: 3200, som: 'tambor' },
  moveu: { efeito: 'desliza', ms: 1200, som: 'vento' },
  trocouLocais: { efeito: 'troca', ms: 1700, som: 'vento' },
  destruiu: { efeito: 'destroi', ms: 1300, som: 'impacto' },
  descartou: { efeito: 'descarta', ms: 1300, som: 'caindo' },
  criou: { efeito: 'cresce', ms: 1300, som: 'estalo' },
  poder: { efeito: 'salta', ms: 1100, som: 'sobe' },
  transformou: { efeito: 'gira', ms: 1300, som: 'brilho' },
  localRemovido: { efeito: 'afunda', ms: 2600, som: 'trovao' },
  turno: { efeito: 'turno', ms: 1300, som: 'sino' },
  mirou: { efeito: 'golpe', ms: GOLPE_MS, som: 'vento' },
  // o som do fim (vitória, derrota ou empate) toca na tela de fim, que também atende à desistência
  fim: { efeito: 'comemora', ms: 1000, som: null },
  comprou: { efeito: null, ms: 0, som: null },
}

/** Quanto dura a cena da carta no centro: chega, mostra o que houve e vai para o lugar dela. */
export const PALCO_MS: Record<EfeitoPalco, number> = { destroi: 2100, descarta: 1900, volta: 2000, embaralha: 1700, invoca: 1800 }

export type Pilha = 'mao' | 'deck' | 'descarte'
/** Para onde vai a carta do centro; null = para a vaga dela na mesa. */
export const DESTINO: Record<EfeitoPalco, Pilha | null> = { destroi: 'descarte', descarta: 'descarte', volta: 'mao', embaralha: 'deck', invoca: null }

const MINIMO_MS = 900
const INTRO_MS = 1500
/** As cartas invocadas entram uma depois da outra. */
const ENTRE_CRIADAS_MS = 300
const MAX_SONS = 4

export type Saida = { uid: string; local: number; dono: Lado; vaga: number; linhas: number }

export type NoPalco = {
  uid: string
  dono: Lado
  efeito: EfeitoPalco
  /** de onde a carta vem; null = acabou de ser criada */
  de: Zona | null
  /** mostra o verso: ninguém pode saber qual carta é */
  virada: boolean
}

export type Animacao = {
  antes: Estado
  /** quanto cada carta espera para entrar, em ms */
  atrasos: Record<string, number>
  cartas: Record<string, EfeitoCarta>
  /** soma do que cada carta ganhou ou perdeu no passo */
  poderes: Record<string, number>
  /** cartas que se fundiram com outra (Franky, Rumble Ball), na vaga onde estavam */
  saidas: Saida[]
  /** cartas mostradas grandes no centro */
  palco: NoPalco[]
  locais: Record<number, EfeitoLocal>
  /** cartas que soltam o efeito delas (ui/assinaturas.ts): reveladas, criadas, transformadas ou invocadas */
  assinaturas: { uid: string; cartaId: string }[]
  /** cartas que atingem outras (ui/golpes.ts) */
  golpes: { de: string; carta: string; alvos: string[] }[]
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
    antes, cartas: {}, poderes: {}, saidas: [], palco: [], locais: {}, atrasos: {}, assinaturas: [], golpes: [],
  }
  const mostrar = (uid: string, efeito: EfeitoPalco, virada = false) =>
    a.palco.push({ uid, dono: depois.cartas[uid]!.dono, efeito, de: antes.cartas[uid]?.zona ?? null, virada })
  for (const c of Object.values(depois.cartas)) {
    const era = antes.cartas[c.uid]
    if (c.zona === 'campo' && !noCampo(antes, c.uid)) {
      // do deck ou do descarte direto para a mesa; as criadas e as jogadas da mão entram sem cena
      if (c.revelada && (era?.zona === 'deck' || era?.zona === 'descarte')) mostrar(c.uid, 'invoca')
      else a.cartas[c.uid] = 'pousa'
    }
    // a mão é secreta: o que sai dela para o deck (Kuma) aparece virado
    if (c.zona === 'deck' && era?.zona !== 'deck') mostrar(c.uid, 'embaralha', era?.zona === 'mao')
  }
  const noPalco = (uid: string) => a.palco.some((p) => p.uid === uid)
  // se a carta teve mais de um evento, vale o de maior peso
  const peso: EfeitoCarta[] = ['pousa', 'balanca', 'desliza', 'cresce', 'vira', 'gira']
  const marcar = (uid: string, ef: EfeitoCarta) => {
    if (!noCampo(depois, uid) || noPalco(uid)) return
    const atual = a.cartas[uid]
    if (!atual || peso.indexOf(ef) > peso.indexOf(atual)) a.cartas[uid] = ef
  }
  let criadas = 0
  for (const ev of novos) {
    switch (ev.t) {
      case 'revelou': marcar(ev.uid, 'vira'); break
      case 'ocultou': marcar(ev.uid, 'balanca'); break
      case 'moveu':
        if (ev.para < 0) mostrar(ev.uid, 'volta')
        else marcar(ev.uid, 'desliza')
        break
      case 'destruiu': {
        const era = antes.cartas[ev.uid]
        // com o local removido, a carta afunda junto com ele
        if (era?.zona !== 'campo' || noCampo(depois, ev.uid) || depois.locais[era.local!]!.removido) break
        mostrar(ev.uid, 'destroi', !era.revelada || era.oculta)
        break
      }
      case 'criou':
        if (noPalco(ev.uid)) break
        marcar(ev.uid, 'cresce')
        a.atrasos[ev.uid] ??= criadas++ * ENTRE_CRIADAS_MS
        break
      case 'transformou': marcar(ev.uid, 'gira'); break
      case 'poder': a.poderes[ev.uid] = (a.poderes[ev.uid] ?? 0) + ev.valor; break
      case 'descartou': mostrar(ev.uid, 'descarta'); break
      case 'mirou':
        if (GOLPE[ev.carta]) a.golpes.push({ de: ev.de, carta: ev.carta, alvos: ev.alvos })
        break
      case 'localRevelado': a.locais[ev.local] = 'vira'; break
      case 'localRemovido': a.locais[ev.local] = 'afunda'; break
      case 'trocouLocais':
        a.locais[ev.a] ??= 'desliza'
        a.locais[ev.b] ??= 'desliza'
        break
    }
  }
  for (const { uid, cartaId, revelada, oculta } of Object.values(depois.cartas)) {
    const ef = a.cartas[uid]
    const surge = ef === 'vira' || ef === 'cresce' || ef === 'gira' || a.palco.some((p) => p.uid === uid && p.efeito === 'invoca')
    // carta virada ou oculta (Smoker) não pode se entregar pelo efeito
    if (surge && revelada && !oculta) a.assinaturas.push({ uid, cartaId })
  }
  // local que virou outro (Onigashima vira Ruínas) não tem evento próprio
  depois.locais.forEach((l, i) => {
    if (l.revelado && antes.locais[i]!.revelado && l.cartaId !== antes.locais[i]!.cartaId) a.locais[i] ??= 'muda'
  })
  antes.locais.forEach((l, local) => {
    if (l.removido || a.locais[local] === 'afunda') return // o local inteiro afunda junto
    for (const dono of [0, 1] as Lado[]) {
      const cartas = noLocal(antes, local, dono)
      const linhas = Math.ceil(Math.max(capacidade(antes, local), cartas.length) / 2)
      cartas.forEach((c, vaga) => {
        if (!noCampo(depois, c.uid) && !noPalco(c.uid)) a.saidas.push({ uid: c.uid, local, dono, vaga, linhas })
      })
    }
  })
  return a
}

type Fase = { estado: Estado; novos: Evento[] }

/**
 * Em que local a carta estava logo depois do evento `k`, andando de trás para a frente a partir do
 * quadro final. null = não dá para saber (ela saiu da mesa depois).
 */
function localDepoisDe(quadro: Estado, novos: Evento[], k: number, uid: string): number | null {
  const c = quadro.cartas[uid]!
  let local = c.zona === 'campo' ? c.local : null
  for (let i = novos.length - 1; i > k; i--) {
    const ev = novos[i]!
    if (ev.t === 'moveu' && ev.uid === uid) local = ev.de
    else if (ev.t === 'trocouLocais') local = local === ev.a ? ev.b : local === ev.b ? ev.a : local
  }
  return local
}

/** Leva o rascunho `e` (só de tela) para depois do evento `k`. false = não dá para reconstruir. */
function avancar(e: Estado, quadro: Estado, novos: Evento[], k: number): boolean {
  const ev = novos[k]!
  const entrar = (uid: string): boolean => {
    const local = localDepoisDe(quadro, novos, k, uid)
    if (local === null) return false
    const c = structuredClone(e.cartas[uid] ?? quadro.cartas[uid]!)
    e.cartas[uid] = { ...c, zona: 'campo', local, revelada: true, oculta: false, saida: null, ordem: quadro.cartas[uid]!.ordem }
    return true
  }
  if (!('uid' in ev)) {
    if (ev.t === 'turno') e.turno = ev.turno
    if (ev.t === 'localRevelado') e.locais[ev.local]!.revelado = true
    if (ev.t === 'localRemovido') e.locais[ev.local]!.removido = true
    if (ev.t === 'trocouLocais') {
      const [a, b] = [e.locais[ev.a]!, e.locais[ev.b]!]
      ;[a.posicao, b.posicao] = [b.posicao, a.posicao]
      for (const c of Object.values(e.cartas)) {
        if (c.zona === 'campo') c.local = c.local === ev.a ? ev.b : c.local === ev.b ? ev.a : c.local
      }
    }
    return true
  }
  if (ev.t === 'criou') return entrar(ev.uid)
  const c = e.cartas[ev.uid]
  if (!c) return false
  switch (ev.t) {
    case 'revelou':
      if (c.zona !== 'campo') return entrar(ev.uid)
      Object.assign(c, { revelada: true, oculta: false })
      break
    case 'ocultou': c.oculta = true; break
    case 'destruiu':
    case 'descartou': Object.assign(c, { zona: 'descarte', local: null }); break
    case 'moveu':
      if (ev.para < 0) Object.assign(c, { zona: 'mao', local: null, revelada: false, custoMod: quadro.cartas[ev.uid]!.custoMod })
      else Object.assign(c, { local: ev.para, dono: quadro.cartas[ev.uid]!.dono, ordem: quadro.cartas[ev.uid]!.ordem })
      break
    case 'poder': c.mods.push({ tipo: 'soma', valor: ev.valor, origem: '' }); break
    case 'transformou': Object.assign(c, { cartaId: ev.em, mods: [], custoFixo: null }); break
  }
  return true
}

/** Eventos seguidos da mesma cena aparecem juntos. */
function cenaDe(e: Estado, quadro: Estado, ev: Evento): string {
  switch (ev.t) {
    case 'turno':
    case 'localRevelado':
    case 'trocouLocais':
    case 'mirou':
    case 'descartou': return ev.t
    case 'revelou': return noCampo(e, ev.uid) ? 'vira' : 'invoca'
    case 'criou': return e.cartas[ev.uid] ? 'invoca' : 'resto'
    case 'destruiu': {
      const local = e.cartas[ev.uid]?.local
      return typeof local === 'number' && quadro.locais[local]!.removido ? 'resto' : 'destruiu'
    }
    case 'moveu': return ev.para < 0 ? 'volta' : 'resto'
    default: return 'resto'
  }
}

/**
 * O motor resolve muita coisa de uma vez (o turno começa, o local vira e invoca cartas; a carta destrói
 * outra e ganha Poder). Aqui isso vira uma cena de cada vez, com estados intermediários só de tela. O
 * último é sempre o quadro do motor.
 */
function dividir(mostrado: Estado, quadro: Estado, novos: Evento[]): Fase[] {
  const fases: Fase[] = []
  let e = mostrado
  let cena = ''
  /** compras não aparecem: vão junto com a cena vizinha */
  let compras: Evento[] = []
  for (let k = 0; k < novos.length; k++) {
    const ev = novos[k]!
    if (ANIMACAO[ev.t].efeito === null) {
      ;(fases.at(-1)?.novos ?? compras).push(ev)
      continue
    }
    const tipo = cenaDe(e, quadro, ev)
    if (tipo !== cena) {
      e = structuredClone(e)
      fases.push({ estado: e, novos: compras })
      compras = []
      cena = tipo
    }
    fases.at(-1)!.novos.push(ev)
    if (!avancar(e, quadro, novos, k)) {
      fases.at(-1)!.novos.push(...novos.slice(k + 1))
      break
    }
  }
  const embaralhou = Object.values(quadro.cartas).some((c) => c.zona === 'deck' && e.cartas[c.uid]?.zona !== 'deck')
  const mudou = quadro.locais.some((l, i) => l.revelado && e.locais[i]!.revelado && l.cartaId !== e.locais[i]!.cartaId)
  if (fases.length === 0 || embaralhou || mudou) fases.push({ estado: quadro, novos: compras })
  else fases.at(-1)!.estado = quadro
  return fases
}

/** Roteiro da revelação. Quadros sem evento novo nem carta nova na mesa são pulados, menos o primeiro e o último. */
export function montarPassos(antes: Estado, quadros: Estado[]): PassoAnimado[] {
  const passos: PassoAnimado[] = []
  let mostrado = antes
  const incluir = ({ estado, novos }: Fase, intro = false) => {
    const anim = animar(mostrado, estado, novos)
    const maior = Math.max(MINIMO_MS, ...novos.map((ev) => ANIMACAO[ev.t].ms), ...anim.palco.map((p) => PALCO_MS[p.efeito] + 100))
    passos.push({ estado, novos, anim, intro, ms: intro ? INTRO_MS : maior + Math.max(0, ...Object.values(anim.atrasos)) })
    mostrado = estado
  }
  quadros.forEach((q, k) => {
    const novos = q.log.slice((k === 0 ? antes : quadros[k - 1]!).log.length)
    const chegou = Object.values(q.cartas).some((c) => c.zona === 'campo' && !noCampo(mostrado, c.uid))
    if (k > 0 && novos.length === 0 && !chegou && k < quadros.length - 1) return
    // o 1º quadro é a mesa com as cartas viradas: vale um aviso antes de revelar (só no fim de turno)
    if (k === 0 && !antes.aguardando && quadros.length > 1) return incluir({ estado: q, novos }, true)
    for (const f of dividir(mostrado, q, novos)) incluir(f)
  })
  return passos
}

/** A mesa de antes do 1º turno: o motor já entrega a partida com o primeiro local virado. */
export function antesDaAbertura(inicio: Estado): Estado {
  const e = structuredClone(inicio)
  e.log = e.log.slice(0, e.log.findIndex((ev) => ev.t === 'turno'))
  e.turno = 0
  for (const l of e.locais) l.revelado = false
  for (const c of Object.values(e.cartas)) if (c.zona === 'campo') delete e.cartas[c.uid]
  return e
}

/** Sons do passo, sem repetir (menos o das criadas, uma a uma), com o atraso de cada um em segundos. */
export function sonsDoPasso(novos: Evento[], palco: NoPalco[] = []): { som: NomeSom; em: number }[] {
  const lista: { som: NomeSom; em: number }[] = []
  let criadas = 0
  // o som sai quando a carta já está no centro
  const quando = { destroi: 0.85, descarta: 1.45, volta: 0, embaralha: 0.1, invoca: 0 }
  if (palco.some((p) => p.efeito === 'embaralha')) lista.push({ som: 'virar', em: quando.embaralha })
  for (const ev of novos) {
    const cenaPropria = 'uid' in ev && palco.find((p) => p.uid === ev.uid)
    // a carta que afunda com o local não tem som próprio
    if (ev.t === 'destruiu' && !cenaPropria) continue
    const som = ev.t === 'poder' && ev.valor < 0 ? 'desce' : ANIMACAO[ev.t].som
    if (!som || (ev.t === 'poder' && ev.valor === 0)) continue
    if (cenaPropria) {
      if (!lista.some((l) => l.som === som)) lista.push({ som, em: quando[cenaPropria.efeito] })
    } else if (ev.t === 'criou') lista.push({ som, em: (criadas++ * ENTRE_CRIADAS_MS) / 1000 })
    else if (!lista.some((l) => l.som === som)) lista.push({ som, em: lista.length * 0.12 })
  }
  return lista.slice(0, MAX_SONS)
}
