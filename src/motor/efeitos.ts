// Operações que mudam o rascunho do estado durante a resolução.
import { cartaDeJogo } from './dados'
import { habilidade } from './habilidades/registro'
import type { Ctx } from './habilidades/registro'
import {
  ativa, custo, inst, inteiro, locaisAtivos, novaCarta, outro, podeEntrar, poder, protegidoDeReducao,
  visiveis,
} from './nucleo'
import type { CartaInst, Lado, Modificador } from './tipos'

export function log(ctx: Ctx, ev: Parameters<Ctx['e']['log']['push']>[0]): void {
  ctx.e.log.push(ev)
}

// ---------- Poder ----------

/** Aplica um modificador permanente. Reduções são ignoradas se a carta está protegida. */
export function modificar(ctx: Ctx, c: CartaInst, mod: Modificador): boolean {
  const antes = poder(ctx.e, c.uid)
  const reduz = mod.tipo === 'soma' ? mod.valor < 0 : mod.valor < antes
  if (reduz && protegidoDeReducao(ctx.e, c)) return false
  c.mods.push(mod)
  log(ctx, { t: 'poder', uid: c.uid, valor: poder(ctx.e, c.uid) - antes })
  return true
}

export const somar = (ctx: Ctx, c: CartaInst, valor: number, origem: string) =>
  modificar(ctx, c, { tipo: 'soma', valor, origem })

export const definir = (ctx: Ctx, c: CartaInst, valor: number, origem: string) =>
  modificar(ctx, c, { tipo: 'define', valor, origem })

// ---------- mão e deck ----------

export function comprar(ctx: Ctx, lado: Lado): CartaInst | null {
  const j = ctx.e.jogadores[lado]
  const uid = j.deck.shift()
  if (!uid) return null
  const c = inst(ctx.e, uid)
  c.zona = 'mao'
  j.mao.push(uid)
  log(ctx, { t: 'comprou', jogador: lado, uid })
  return c
}

/** Põe uma carta (nova ou existente) numa posição aleatória do deck. */
export function embaralharNoDeck(ctx: Ctx, c: CartaInst): void {
  tirarDeZona(ctx, c)
  const deck = ctx.e.jogadores[c.dono].deck
  c.zona = 'deck'
  c.local = null
  deck.splice(inteiro(ctx.e, deck.length + 1), 0, c.uid)
}

function tirarDeZona(ctx: Ctx, c: CartaInst): void {
  const j = ctx.e.jogadores[c.dono]
  for (const lista of [j.deck, j.mao, j.descarte]) {
    const i = lista.indexOf(c.uid)
    if (i >= 0) lista.splice(i, 1)
  }
}

export function descartar(ctx: Ctx, c: CartaInst): void {
  tirarDeZona(ctx, c)
  c.zona = 'descarte'
  c.local = null
  c.saida = 'descartada'
  ctx.e.jogadores[c.dono].descarte.push(c.uid)
  log(ctx, { t: 'descartou', uid: c.uid })
}

/** Volta para a mão do jeito que está (bônus e reduções ficam). */
export function paraMao(ctx: Ctx, c: CartaInst): void {
  tirarDeZona(ctx, c)
  c.zona = 'mao'
  c.local = null
  c.revelada = false
  ctx.e.jogadores[c.dono].mao.push(c.uid)
}

// ---------- campo ----------

/** Coloca a carta no campo, já revelada (cartas criadas) ou virada (jogadas, até a revelação). */
export function colocar(ctx: Ctx, c: CartaInst, local: number, revelada: boolean): void {
  tirarDeZona(ctx, c)
  c.zona = 'campo'
  c.local = local
  c.revelada = revelada
  c.ordem = ctx.e.proximaOrdem++
}

/** Cria uma carta gerada (token) no campo. Nada é criado sem espaço ou com a Robin. */
export function criar(ctx: Ctx, cartaId: string, dono: Lado, local: number): CartaInst | null {
  if (!podeEntrar(ctx.e, local, dono)) return null
  const c = novaCarta(ctx.e, cartaId, dono, 'campo')
  colocar(ctx, c, local, true)
  log(ctx, { t: 'criou', uid: c.uid })
  return c
}

export function criarNaMao(ctx: Ctx, cartaId: string, dono: Lado): CartaInst {
  const c = novaCarta(ctx.e, cartaId, dono, 'mao')
  ctx.e.jogadores[dono].mao.push(c.uid)
  return c
}

/** Locais para onde a carta pode ir (menos o atual). */
export function destinos(ctx: Ctx, c: CartaInst): number[] {
  return locaisAtivos(ctx.e).filter((i) => i !== c.local && podeEntrar(ctx.e, i, c.dono))
}

export function mover(ctx: Ctx, c: CartaInst, para: number): boolean {
  if (c.zona !== 'campo' || c.local === null || c.local === para || !podeEntrar(ctx.e, para, c.dono)) return false
  const de = c.local
  c.local = para
  c.ordem = ctx.e.proximaOrdem++ // vai para o fim da fila do novo local
  log(ctx, { t: 'moveu', uid: c.uid, de, para })
  // Carrot: +2 a cada carta que chega ao local dela (dos dois jogadores)
  for (const k of visiveis(ctx.e, para)) {
    if (k.cartaId === 'carrot' && k.uid !== c.uid && ativa(ctx.e, k)) somar(ctx, k, 2, 'carrot')
  }
  return true
}

/** Move para um local aleatório com espaço (o sorteio pertence a `dono`, por causa do Vegapunk). */
export function moverAleatorio(ctx: Ctx, c: CartaInst, dono: Lado, origem: string): boolean {
  const para = ctx.localAleatorio(dono, destinos(ctx, c), origem)
  return para !== null && mover(ctx, c, para)
}

export function transformar(ctx: Ctx, c: CartaInst, cartaId: string): void {
  c.cartaId = cartaId
  c.mods = []
  c.custoFixo = null
  c.anulada = false
  log(ctx, { t: 'transformou', uid: c.uid, em: cartaId })
}

/** Não pode ser destruída: Jozu (ele mesmo) e Bartolomeo (suas cartas no local dele). */
export function indestrutivel(ctx: Ctx, c: CartaInst): boolean {
  if (c.cartaId === 'jozu' && ativa(ctx.e, c)) return true
  return visiveis(ctx.e, c.local!, c.dono).some((b) => b.cartaId === 'bartolomeo' && ativa(ctx.e, b))
}

/**
 * Destrói uma carta do campo. Devolve false se ela resistiu (protegida ou Blueno).
 * `forcar` ignora Jozu e Bartolomeo (Big Mom); o que acontece ao ser destruída vale igual.
 */
export function destruir(ctx: Ctx, c: CartaInst, opcoes: { forcar?: boolean } = {}): boolean {
  if (c.zona !== 'campo' || c.local === null) return false
  if (!opcoes.forcar && indestrutivel(ctx, c)) return false
  const estavaAtiva = ativa(ctx.e, c)
  const estavaVirada = !c.revelada || c.oculta
  if (c.cartaId === 'blueno' && estavaAtiva) {
    if (moverAleatorio(ctx, c, c.dono, 'blueno')) {
      somar(ctx, c, 2, 'blueno')
      return false
    }
  }
  const local = c.local
  const poderAntes = poder(ctx.e, c.uid)
  tirarDeZona(ctx, c)
  c.zona = 'descarte'
  c.local = null
  c.revelada = false
  c.saida = 'destruida'
  ctx.e.jogadores[c.dono].descarte.push(c.uid)
  log(ctx, { t: 'destruiu', uid: c.uid })

  const h = habilidade(c.cartaId)
  if (estavaAtiva && h?.aoSerDestruida) {
    h.aoSerDestruida(ctx, c, local, poderAntes)
    return true
  }
  // Mansherry: a carta destruída do dono volta ao mesmo local com +2 (sem limite). Se a Big Mom está
  // removendo o local, volta em outro, aleatório. Carta ainda virada não volta de jeito nenhum.
  if (estavaVirada) return true
  const mansherry = visiveis(ctx.e, undefined, c.dono).find((m) => m.cartaId === 'mansherry' && ativa(ctx.e, m))
  if (mansherry) {
    const livres = (ctx.e.locais[local]!.caindo ? locaisAtivos(ctx.e) : [local]).filter((i) => podeEntrar(ctx.e, i, c.dono))
    const volta = ctx.localAleatorio(c.dono, livres, 'mansherry')
    if (volta !== null) {
      voltarAoCampo(ctx, c, volta)
      somar(ctx, c, 2, 'mansherry')
    }
  }
  return true
}

/** Uma carta do descarte volta ao campo, revelada, com os bônus e reduções que tinha. */
export function voltarAoCampo(ctx: Ctx, c: CartaInst, local: number): void {
  c.saida = null
  colocar(ctx, c, local, true)
  log(ctx, { t: 'criou', uid: c.uid })
}

export const ehSemHabilidade = (c: CartaInst) => cartaDeJogo(c.cartaId).categoria === 'sem_habilidade'
export { outro, custo }
