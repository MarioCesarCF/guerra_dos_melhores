// Consultas e utilidades sobre um Estado. Funções que recebem `e` e não o alteram,
// exceto as de RNG e criação, que alteram o rascunho em uso pela resolução.
import { cartaDeJogo, cartaLocal } from './dados'
import { habilidade } from './habilidades/registro'
import { proximo } from './rng'
import type { CartaInst, Estado, Lado, Zona } from './tipos'

export const outro = (l: Lado): Lado => (l === 0 ? 1 : 0)

// ---------- RNG ----------

export function aleatorio(e: Estado): number {
  const [v, s] = proximo(e.rng)
  e.rng = s
  return v
}

export function inteiro(e: Estado, n: number): number {
  return Math.floor(aleatorio(e) * n)
}

export function embaralhar<T>(e: Estado, lista: T[]): T[] {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = inteiro(e, i + 1)
    ;[a[i], a[j]] = [a[j] as T, a[i] as T]
  }
  return a
}

/** Sorteia até `n` itens distintos, na ordem sorteada. */
export function sortear<T>(e: Estado, lista: T[], n: number): T[] {
  return embaralhar(e, lista).slice(0, n)
}

// ---------- cartas ----------

export function inst(e: Estado, uid: string): CartaInst {
  const c = e.cartas[uid]
  if (!c) throw new Error(`instância desconhecida: ${uid}`)
  return c
}

export function novaCarta(e: Estado, cartaId: string, dono: Lado, zona: Zona): CartaInst {
  const uid = `c${e.proximoUid++}`
  const c: CartaInst = {
    uid, cartaId, dono, zona, local: null, ordem: 0, revelada: false, oculta: false, anulada: false,
    mods: [], custoMod: 0, custoFixo: null, saida: null, turnoJogada: null, arte: 0,
  }
  e.cartas[uid] = c
  return c
}

export const temHabilidade = (c: CartaInst) => cartaDeJogo(c.cartaId).categoria !== 'sem_habilidade'

// ---------- locais ----------

export function localAtivo(e: Estado, local: number): boolean {
  const l = e.locais[local]
  return !!l && !l.removido
}

/** Efeito do local vale: revelado e não removido. */
export function efeitoDoLocal(e: Estado, local: number, id: string): boolean {
  const l = e.locais[local]
  return !!l && l.revelado && !l.removido && l.cartaId === id
}

export function locaisAtivos(e: Estado): number[] {
  return e.locais.map((_, i) => i).filter((i) => localAtivo(e, i))
}

/** Local vizinho à direita na mesa (pula locais removidos pela Big Mom), ou null. */
export function localADireita(e: Estado, local: number): number | null {
  const pos = e.locais[local]!.posicao
  const vizinhos = locaisAtivos(e).filter((i) => e.locais[i]!.posicao > pos)
  if (!vizinhos.length) return null
  return vizinhos.reduce((a, b) => (e.locais[b]!.posicao < e.locais[a]!.posicao ? b : a))
}

export function capacidade(e: Estado, local: number): number {
  return efeitoDoLocal(e, local, 'coliseu') ? 1 : 4
}

/** Cartas no campo num local (reveladas ou não), em ordem de chegada ao local. */
export function noLocal(e: Estado, local: number, lado?: Lado): CartaInst[] {
  return Object.values(e.cartas)
    .filter((c) => c.zona === 'campo' && c.local === local && (lado === undefined || c.dono === lado))
    .sort((a, b) => a.ordem - b.ordem)
}

/** Cartas reveladas e visíveis (contam Poder e sofrem efeitos). */
export function visiveis(e: Estado, local?: number, lado?: Lado): CartaInst[] {
  return Object.values(e.cartas)
    .filter((c) => c.zona === 'campo' && c.revelada && !c.oculta && localAtivo(e, c.local!))
    .filter((c) => (local === undefined || c.local === local) && (lado === undefined || c.dono === lado))
    .sort((a, b) => a.ordem - b.ordem)
}

export function espacos(e: Estado, local: number, lado: Lado): number {
  if (!localAtivo(e, local) || e.locais[local]!.caindo) return 0
  return capacidade(e, local) - noLocal(e, local, lado).length
}

/** Nada pode entrar num local com a Robin ativa (dos dois lados). */
export function bloqueadoPelaRobin(e: Estado, local: number): boolean {
  return visiveis(e, local).some((c) => c.cartaId === 'robin' && ativa(e, c))
}

export function podeEntrar(e: Estado, local: number, lado: Lado): boolean {
  return espacos(e, local, lado) > 0 && !bloqueadoPelaRobin(e, local)
}

// ---------- habilidades ativas ----------

/** A habilidade da carta está valendo agora (revelada, não anulada, sem Teach ou Arlong Park). */
export function ativa(e: Estado, c: CartaInst): boolean {
  if (c.zona !== 'campo' || !c.revelada || c.oculta || c.anulada || c.local === null) return false
  if (!localAtivo(e, c.local)) return false
  const cat = cartaDeJogo(c.cartaId).categoria
  if (cat === 'sem_habilidade') return false
  if (cat === 'constante' && efeitoDoLocal(e, c.local, 'arlong-park')) return false
  // Teach anula Ao Revelar e Constantes do local, menos o dele; na Arlong Park o Teach não vale.
  if ((cat === 'ao_revelar' || cat === 'constante') && !efeitoDoLocal(e, c.local, 'arlong-park')) {
    const teach = visiveis(e, c.local).some((t) => t.cartaId === 'teach' && t.uid !== c.uid && !t.anulada)
    if (teach) return false
  }
  return true
}

/** Vegapunk do jogador em campo: os sorteios das cartas dele viram escolha. */
export function temVegapunk(e: Estado, lado: Lado): boolean {
  return visiveis(e, undefined, lado).some((c) => c.cartaId === 'vegapunk' && ativa(e, c))
}

// ---------- Poder ----------

export function poderPermanente(c: CartaInst): number {
  let v = cartaDeJogo(c.cartaId).poder
  for (const m of c.mods) v = m.tipo === 'define' ? m.valor : v + m.valor
  return v
}

/** Jozu (ele mesmo) e Rayleigh (suas cartas no local dele) impedem reduções, de cartas e de locais. */
export function protegidoDeReducao(e: Estado, c: CartaInst): boolean {
  if (c.zona !== 'campo' || c.local === null) return false
  if (c.cartaId === 'jozu' && ativa(e, c)) return true
  return visiveis(e, c.local, c.dono).some((r) => r.cartaId === 'rayleigh' && ativa(e, r))
}

/**
 * Poder atual: base + modificadores permanentes + Constantes + locais.
 * `semCondicionais` evita recursão (o Luffy olha o Poder das outras cartas).
 */
export function poder(e: Estado, uid: string, semCondicionais = false): number {
  const c = inst(e, uid)
  let v = poderPermanente(c)
  if (c.zona !== 'campo' || c.local === null || !c.revelada || c.oculta) return v
  const protegido = protegidoDeReducao(e, c)
  const somar = (d: number) => {
    if (d < 0 && protegido) return
    v += d
  }
  for (const f of visiveis(e)) {
    if (!ativa(e, f)) continue
    const h = habilidade(f.cartaId)
    if (h?.poderDe) somar(h.poderDe(e, f, c))
    if (!semCondicionais && h?.poderProprio && f.uid === c.uid) somar(h.poderProprio(e, c))
  }
  const l = c.local
  if (efeitoDoLocal(e, l, 'baratie')) somar(1)
  if (efeitoDoLocal(e, l, 'punk-hazard')) somar(-2)
  return v
}

// ---------- custo ----------

export function custo(e: Estado, uid: string, local?: number): number {
  const c = inst(e, uid)
  let v = (c.custoFixo ?? cartaDeJogo(c.cartaId).custo) + c.custoMod
  if (c.zona === 'mao') {
    const vivis = visiveis(e, undefined, c.dono).filter((v2) => v2.cartaId === 'vivi' && ativa(e, v2)).length
    v -= vivis
  }
  if (local !== undefined && efeitoDoLocal(e, local, 'skypiea')) v -= 1
  return Math.max(0, v)
}

// ---------- placar ----------

/** Total de Poder de cada lado em cada local ativo (com Kid, One Piece e Laugh Tale). */
export function totais(e: Estado): [number, number][] {
  const t: [number, number][] = e.locais.map(() => [0, 0])
  for (const c of visiveis(e)) t[c.local!]![c.dono] += poder(e, c.uid)
  for (const f of visiveis(e)) {
    if (!ativa(e, f)) continue
    for (const b of habilidade(f.cartaId)?.bonusLocal?.(e, f) ?? []) t[b.local]![b.lado] += b.valor
  }
  const lt = e.locais.findIndex((_, i) => efeitoDoLocal(e, i, 'laugh-tale'))
  if (lt >= 0) {
    const [a, b] = t[lt]!
    if (a !== b) {
      const lado: Lado = a > b ? 0 : 1
      for (const i of locaisAtivos(e)) if (i !== lt) t[i]![lado] += 4
    }
  }
  for (let i = 0; i < t.length; i++) if (!localAtivo(e, i)) t[i] = [0, 0]
  return t
}

/**
 * Quem vence: mais locais vencidos; empate em locais → maior soma de Poder; empate → null.
 * Cobre 1 a 1 com empate, 1 vitória e 2 empates, 3 empates e mesa com menos locais (Big Mom).
 */
export function vencedor(e: Estado): { vencedor: Lado | null; totais: [number, number][] } {
  const t = totais(e)
  const ganhos = [0, 0]
  const soma = [0, 0]
  for (const i of locaisAtivos(e)) {
    const [a, b] = t[i]!
    soma[0]! += a
    soma[1]! += b
    if (a > b) ganhos[0]!++
    else if (b > a) ganhos[1]!++
  }
  let v: Lado | null = null
  if (ganhos[0] !== ganhos[1]) v = ganhos[0]! > ganhos[1]! ? 0 : 1
  else if (soma[0] !== soma[1]) v = soma[0]! > soma[1]! ? 0 : 1
  return { vencedor: v, totais: t }
}

export const nomeLocal = (e: Estado, local: number) => cartaLocal(e.locais[local]!.cartaId).nome
