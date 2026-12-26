// Máquina de turnos: fila de passos, revelação e escolhas com pausa.
import { cartaDeJogo, LOCAIS_SORTEAVEIS } from './dados'
import { colocar, comprar, definir, destruir, log, moverAleatorio, mover, somar } from './efeitos'
import { habilidade, habilidadeLocal } from './habilidades/registro'
import type { Ctx } from './habilidades/registro'
import {
  ativa, custo, efeitoDoLocal, embaralhar, espacos, inst, localAtivo, locaisAtivos, novaCarta, outro,
  podeEntrar, sortear, temVegapunk, vencedor, visiveis, bloqueadoPelaRobin, inteiro,
} from './nucleo'
import type { Acao, CartaInst, Escolha, Estado, Jogada, Lado, Passo } from './tipos'

export const TAMANHO_DECK = 12
export const MAO_INICIAL = 3

class Pausa {
  constructor(readonly escolha: Escolha) {}
}

// ---------- contexto ----------

function criarCtx(e: Estado): Ctx {
  let resposta = 0
  const ctx: Ctx = {
    e,
    escolher(jogador, tipo, opcoes, min, max, origem) {
      const r = e.respostas[resposta++]
      if (r === undefined) throw new Pausa({ jogador, tipo, opcoes, min, max, origem })
      return r
    },
    aleatorios(dono, opcoes, n, origem) {
      if (opcoes.length <= n) return [...opcoes]
      if (temVegapunk(e, dono)) return ctx.escolher(dono, 'alvos', opcoes, n, n, origem)
      return sortear(e, opcoes, n)
    },
    localAleatorio(dono, opcoes, origem) {
      if (opcoes.length === 0) return null
      if (opcoes.length === 1) return opcoes[0]!
      if (temVegapunk(e, dono)) {
        const [l] = ctx.escolher(dono, 'alvos', opcoes.map((i) => `L${i}`), 1, 1, origem)
        return Number(l!.slice(1))
      }
      return opcoes[inteiro(e, opcoes.length)]!
    },
  }
  return ctx
}

// ---------- criação ----------

export type NovaPartida = {
  seed: number
  decks: [string[], string[]]
  /** só para testes: fixa os 3 locais, na ordem da mesa */
  locais?: string[]
  /** só para testes: não embaralha os decks */
  semEmbaralhar?: boolean
}

export function criarPartida(p: NovaPartida): Estado {
  const e: Estado = {
    deckInicial: [[], []],
    seed: p.seed, rng: p.seed | 0, turno: 0, turnoFinal: 6, prioridade: 0, proximoUid: 1, proximaOrdem: 1,
    jogadores: [0, 1].map(() => ({ deck: [], mao: [], descarte: [], energia: 0, confirmou: false, jogadas: [] })) as unknown as Estado['jogadores'],
    cartas: {}, locais: [], efeitos: [], fila: [], aguardando: null, respostas: [], resultado: null, log: [],
  }
  for (const lado of [0, 1] as Lado[]) {
    const ids = p.decks[lado]
    const uids = ids.map((id) => novaCarta(e, id, lado, 'deck').uid)
    e.deckInicial[lado] = ids.map((cartaId, i) => ({ uid: uids[i]!, cartaId }))
    e.jogadores[lado].deck = p.semEmbaralhar ? uids : embaralhar(e, uids)
  }
  const ids = p.locais ?? sortear(e, LOCAIS_SORTEAVEIS, 3)
  e.locais = ids.map((cartaId, posicao) => ({ cartaId, posicao, revelado: false, removido: false }))
  const ctx = criarCtx(e)
  for (const lado of [0, 1] as Lado[]) for (let i = 0; i < MAO_INICIAL; i++) comprar(ctx, lado)
  e.fila = [{ tipo: 'inicioDoTurno' }]
  return executar(e)
}

// ---------- planejamento ----------

export function energiaRestante(e: Estado, lado: Lado): number {
  const j = e.jogadores[lado]
  return j.energia - j.jogadas.reduce((s, jg) => s + (jg.tipo === 'jogar' ? custo(e, jg.uid, jg.local) : 0), 0)
}

/** Quantas cartas o local ganha com as jogadas pendentes; a que vai sair dele (Koby) libera o espaço. */
function saldoPendente(e: Estado, lado: Lado, local: number): number {
  const { jogadas } = e.jogadores[lado]
  const saem = jogadas.filter((j) => j.tipo === 'mover' && inst(e, j.uid).local === local).length
  return jogadas.filter((j) => j.local === local).length - saem
}

/** Motivo pelo qual a jogada não pode ser feita, ou null se pode. */
export function motivoInvalido(e: Estado, a: Acao): string | null {
  if (e.resultado) return 'a partida acabou'
  if (e.aguardando && a.tipo !== 'escolher' && a.tipo !== 'desistir') return 'aguardando uma escolha'
  if (a.tipo !== 'jogar' && a.tipo !== 'mover') return null
  const j = e.jogadores[a.jogador]
  if (j.confirmou) return 'você já confirmou o turno'
  if (!localAtivo(e, a.local)) return 'local inexistente'
  if (j.jogadas.some((jg) => jg.uid === a.uid)) return 'essa carta já foi usada neste turno'
  if (espacos(e, a.local, a.jogador) - saldoPendente(e, a.jogador, a.local) <= 0) return 'local cheio'
  if (bloqueadoPelaRobin(e, a.local)) return 'nenhuma carta pode entrar neste local (Nico Robin)'
  if (a.tipo === 'jogar') {
    if (!j.mao.includes(a.uid)) return 'a carta não está na sua mão'
    if (custo(e, a.uid, a.local) > energiaRestante(e, a.jogador)) return 'energia insuficiente'
    const bloq = e.efeitos.some((f) => f.tipo === 'bloqueio' && f.jogador === a.jogador && f.local === a.local && f.turno === e.turno)
    if (bloq) return 'você não pode jogar neste local neste turno (Sengoku)'
    if (efeitoDoLocal(e, a.local, 'alabasta') && e.turno > 4 && inst(e, a.uid).cartaId !== 'vivi') {
      return 'não é possível jogar cartas em Alabasta após o 4º turno'
    }
    return null
  }
  const c = e.cartas[a.uid]
  if (!c || c.dono !== a.jogador || c.zona !== 'campo' || c.cartaId !== 'koby' || !ativa(e, c)) {
    return 'só o Koby pode ser movido'
  }
  if (c.local === a.local) return 'a carta já está neste local'
  return null
}

// ---------- ações ----------

export function aplicar(estado: Estado, a: Acao): Estado {
  return aplicarInterno(estado, a)
}

/**
 * Igual a `aplicar`, mas devolve também um instantâneo do estado depois de cada passo executado
 * (para a interface animar a revelação). O último quadro é o próprio estado final.
 */
export function aplicarComQuadros(estado: Estado, a: Acao): { estado: Estado; quadros: Estado[] } {
  const quadros: Estado[] = []
  return { estado: aplicarInterno(estado, a, quadros), quadros }
}

function aplicarInterno(estado: Estado, a: Acao, quadros?: Estado[]): Estado {
  const motivo = motivoInvalido(estado, a)
  if (motivo) throw new Error(motivo)
  const e = structuredClone(estado)
  const j = e.jogadores[a.jogador]
  switch (a.tipo) {
    case 'jogar':
    case 'mover':
      j.jogadas.push({ tipo: a.tipo, uid: a.uid, local: a.local })
      return e
    case 'desfazer':
      if (j.confirmou) throw new Error('você já confirmou o turno')
      j.jogadas.pop()
      return e
    case 'confirmar':
      j.confirmou = true
      if (e.jogadores[outro(a.jogador)].confirmou) {
        e.fila = [{ tipo: 'revelarFila' }]
        return executar(e, quadros)
      }
      return e
    case 'reabrir':
      // com os dois confirmados o turno já foi resolvido, então aqui o outro ainda não confirmou
      if (!j.confirmou) throw new Error('você ainda não confirmou o turno')
      j.confirmou = false
      return e
    case 'escolher': {
      const esc = e.aguardando
      if (!esc || esc.jogador !== a.jogador) throw new Error('não há escolha sua pendente')
      const unicas = new Set(a.uids)
      if (unicas.size !== a.uids.length || a.uids.some((u) => !esc.opcoes.includes(u))) throw new Error('escolha inválida')
      if (a.uids.length < esc.min || a.uids.length > esc.max) throw new Error(`escolha de ${esc.min} a ${esc.max}`)
      e.respostas.push(a.uids)
      e.aguardando = null
      return executar(e, quadros)
    }
    case 'desistir':
      e.fila = []
      e.resultado = { vencedor: outro(a.jogador), motivo: 'desistencia', totais: vencedor(e).totais }
      log(criarCtx(e), { t: 'fim', vencedor: outro(a.jogador), motivo: 'desistencia' })
      return e
  }
}

// ---------- execução ----------

function executar(e: Estado, quadros?: Estado[]): Estado {
  let atual = e
  while (atual.fila.length && !atual.resultado) {
    const rascunho = structuredClone(atual)
    const passo = rascunho.fila.shift()!
    try {
      executarPasso(criarCtx(rascunho), passo)
      rascunho.respostas = []
      atual = rascunho
      quadros?.push(rascunho)
    } catch (err) {
      if (!(err instanceof Pausa)) throw err
      const parado = structuredClone(atual)
      parado.aguardando = err.escolha
      quadros?.push(parado)
      return parado
    }
  }
  return atual
}

function executarPasso(ctx: Ctx, p: Passo): void {
  const e = ctx.e
  switch (p.tipo) {
    case 'inicioDoTurno':
      return inicioDoTurno(ctx)
    case 'revelarFila':
      return montarRevelacao(ctx)
    case 'posicionarJogadas':
      return posicionarJogadas(ctx)
    case 'executarJogada':
      return executarJogada(ctx, p.jogador, p.jogada)
    case 'fimDoTurno':
      fimDoTurno(ctx)
      e.fila.push(e.turno >= e.turnoFinal ? { tipo: 'fimDaPartida' } : { tipo: 'inicioDoTurno' })
      return
    case 'fimDaPartida':
      return fimDaPartida(ctx)
  }
}

function inicioDoTurno(ctx: Ctx): void {
  const e = ctx.e
  e.turno++
  log(ctx, { t: 'turno', turno: e.turno })
  e.efeitos = e.efeitos.filter((f) => !('turno' in f) || f.turno >= e.turno)
  const novo = e.locais[e.turno - 1]
  if (novo && e.turno <= 3 && !novo.removido) {
    novo.revelado = true
    log(ctx, { t: 'localRevelado', local: e.turno - 1 })
    habilidadeLocal(novo.cartaId)?.aoAparecer?.(ctx, e.turno - 1)
  }
  for (const lado of [0, 1] as Lado[]) {
    comprar(ctx, lado)
    const j = e.jogadores[lado]
    const bonus = e.efeitos
      .filter((f) => f.tipo === 'energia' && f.jogador === lado && f.turno === e.turno)
      .reduce((s, f) => s + (f.tipo === 'energia' ? f.valor : 0), 0)
    j.energia = e.turno + bonus
    j.confirmou = false
    j.jogadas = []
  }
  for (const i of locaisAtivos(e)) {
    if (e.locais[i]!.revelado && e.turno > i + 1) habilidadeLocal(e.locais[i]!.cartaId)?.inicioDoTurno?.(ctx, i)
  }
  for (const c of visiveis(e)) if (ativa(e, c)) habilidade(c.cartaId)?.inicioDoTurno?.(ctx, c)
}

/**
 * Define quem revela primeiro e enfileira o turno. Os movimentos (Koby) vêm antes de tudo: as cartas
 * jogadas podem ocupar o espaço que eles liberam.
 */
function montarRevelacao(ctx: Ctx): void {
  const e = ctx.e
  const v = vencedor(e).vencedor
  e.prioridade = v ?? (inteiro(e, 2) as Lado)
  const passos = (tipo: Jogada['tipo']): Passo[] =>
    ordemDeRevelacao(e).flatMap((jogador) =>
      e.jogadores[jogador].jogadas
        .filter((jg) => jg.tipo === tipo)
        .map((jogada): Passo => ({ tipo: 'executarJogada', jogador, jogada })),
    )
  const movimentos = passos('mover')
  if (movimentos.length) e.fila.push(...movimentos, { tipo: 'posicionarJogadas' })
  else posicionarJogadas(ctx)
  e.fila.push(...passos('jogar'), { tipo: 'fimDoTurno' })
}

const ordemDeRevelacao = (e: Estado): Lado[] => [e.prioridade, outro(e.prioridade)]

/** Põe as cartas jogadas na mesa, viradas, pagando a energia. */
function posicionarJogadas(ctx: Ctx): void {
  const e = ctx.e
  for (const lado of ordemDeRevelacao(e)) {
    const j = e.jogadores[lado]
    for (const jg of j.jogadas) {
      if (jg.tipo !== 'jogar') continue
      const c = inst(e, jg.uid)
      j.energia -= custo(e, c.uid, jg.local)
      colocar(ctx, c, jg.local, false)
      c.turnoJogada = e.turno
    }
  }
}

function executarJogada(ctx: Ctx, lado: Lado, jg: Jogada): void {
  const c = inst(ctx.e, jg.uid)
  if (jg.tipo === 'mover') {
    if (c.zona === 'campo' && c.dono === lado) mover(ctx, c, jg.local)
    return
  }
  if (c.zona !== 'campo' || c.revelada) return // destruída ou movida antes de revelar
  revelar(ctx, c, { jogada: true })
}

/** Revela uma carta do campo: efeitos de local ao jogar, Ao Revelar, Thriller Bark e Law. */
export function revelar(ctx: Ctx, c: CartaInst, op: { jogada: boolean; fimDeJogo?: boolean }): void {
  const e = ctx.e
  const local = c.local!
  // Smoker: suas cartas jogadas no local dele só são reveladas no fim da partida
  if (op.jogada && !op.fimDeJogo) {
    const smoker = visiveis(e, local, c.dono).some((s) => s.cartaId === 'smoker' && ativa(e, s))
    if (smoker) {
      c.oculta = true
      log(ctx, { t: 'ocultou', uid: c.uid })
      return
    }
  }
  c.revelada = true
  c.oculta = false
  log(ctx, { t: 'revelou', uid: c.uid })

  if (op.jogada) {
    if (efeitoDoLocal(e, local, 'calm-belt')) definir(ctx, c, 1, 'calm-belt')
    if (efeitoDoLocal(e, local, 'amazon-lily') && custo(e, c.uid) <= 3) {
      c.anulada = true
      definir(ctx, c, 2, 'amazon-lily')
    }
    const hina = e.efeitos.findIndex((f) => f.tipo === 'hina' && f.jogador === c.dono && f.local === local)
    if (hina >= 0) {
      e.efeitos.splice(hina, 1)
      definir(ctx, c, 0, 'hina')
    }
    for (const g of visiveis(e, undefined, outro(c.dono))) {
      if (g.cartaId === 'garp' && ativa(e, g)) somar(ctx, g, 1, 'garp')
    }
  }

  // Loguetown: duas vezes. A habilidade é buscada de novo porque o Bon Clay muda de carta na 1ª.
  const vezes = efeitoDoLocal(e, local, 'loguetown') ? 2 : 1
  for (let i = 0; i < vezes && c.zona === 'campo'; i++) {
    const h = habilidade(c.cartaId)
    if (h?.aoRevelar && cartaDeJogo(c.cartaId).categoria === 'ao_revelar' && ativa(e, c)) h.aoRevelar(ctx, c)
  }

  if (op.jogada && c.zona === 'campo' && efeitoDoLocal(e, c.local!, 'thriller-bark')) {
    const ja = e.efeitos.some((f) => f.tipo === 'thriller' && f.jogador === c.dono)
    if (!ja) {
      e.efeitos.push({ tipo: 'thriller', jogador: c.dono })
      destruir(ctx, c)
    }
  }

  if (c.zona === 'campo' && c.cartaId !== 'law') {
    const law = visiveis(e).find((l) => l.cartaId === 'law' && l.uid !== c.uid && ativa(e, l))
    if (law) moverAleatorio(ctx, c, law.dono, 'law')
  }
}

function fimDoTurno(ctx: Ctx): void {
  const e = ctx.e
  for (const c of visiveis(e)) {
    if (c.zona === 'campo' && ativa(e, c)) habilidade(c.cartaId)?.fimDoTurno?.(ctx, c)
  }
  for (const i of locaisAtivos(e)) {
    const l = e.locais[i]!
    if (l.revelado) habilidadeLocal(l.cartaId)?.fimDoTurno?.(ctx, i)
  }
}

function fimDaPartida(ctx: Ctx): void {
  const e = ctx.e
  const ocultas = Object.values(e.cartas).filter((c) => c.zona === 'campo' && c.oculta).sort((a, b) => a.ordem - b.ordem)
  for (const c of ocultas) if (c.zona === 'campo') revelar(ctx, c, { jogada: true, fimDeJogo: true })
  const r = vencedor(e)
  e.resultado = { vencedor: r.vencedor, motivo: 'normal', totais: r.totais }
  log(ctx, { t: 'fim', vencedor: r.vencedor, motivo: 'normal' })
}

export { podeEntrar }
