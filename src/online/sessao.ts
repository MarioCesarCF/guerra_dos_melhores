// Lógica pura da partida online: a partir da sala (o que está no banco) e do que é só deste aparelho,
// diz o que a tela mostra e o que pode ser feito. Sem React nem Firebase; as regras vêm do motor.
import { aplicar } from '../motor'
import type { Acao, Estado, Jogada, Lado } from '../motor'
import { nomePadrao } from '../ui/sessao'
import type { Verso } from '../ui/sessao'
import { ErroDeReplay, paraAcoes, pronta, refazer } from './replay'
import type { Replay } from './replay'
import type { AcaoOnline, MotivoEncerramento, Partida, Sala } from './tipos'

/** O que fica só neste aparelho. */
export type Local = {
  /** número da partida na sala a que o resto se refere */
  partida: number
  /** último passo cuja revelação já foi vista */
  visto: number
  /** jogadas do passo atual ainda não confirmadas */
  rascunho: { passo: number; jogadas: Jogada[] }
}

type Base = { eu: Lado; nomes: [string, string]; versos: [Verso, Verso]; partida: number }

/** `nao`: ninguém pediu; `eu`: espero o outro; `oponente`: ele espera por mim; `indisponivel`: ele saiu. */
export type Revanche = 'nao' | 'eu' | 'oponente' | 'indisponivel'

export type Visao =
  /** esperando o oponente entrar ou os decks chegarem */
  | { fase: 'lobby'; oponente: string | null }
  /** versões diferentes do motor ou dados que não formam uma partida */
  | ({ fase: 'incompativel' } & Base)
  | ({ fase: 'planejando'; estado: Estado; passo: number; oponenteConfirmou: boolean } & Base)
  /** `estado` inclui as minhas jogadas confirmadas, nunca as do oponente */
  | ({ fase: 'aguardando'; estado: Estado; passo: number; motivo: 'turno' | 'escolha' } & Base)
  | ({ fase: 'escolhendo'; estado: Estado; passo: number } & Base)
  | ({ fase: 'revelando'; antes: Estado; quadros: Estado[]; passo: number } & Base)
  | ({ fase: 'fim'; estado: Estado; revanche: Revanche } & Base)
  | ({ fase: 'encerrada'; motivo: MotivoEncerramento | 'desistencia-dupla'; revanche: Revanche } & Base)

export const AUSENCIA_MS = 5 * 60 * 1000

const outroLado = (l: Lado): Lado => (l === 0 ? 1 : 0)

/** Lado deste aparelho na sala, ou null se ele não participa. */
export function meuLado(sala: Sala, uid: string): Lado | null {
  if (sala.jogadores[0]?.uid === uid) return 0
  return sala.jogadores[1]?.uid === uid ? 1 : null
}

/** Número da partida em andamento (a última com seed e os dois decks), ou 0 se nenhuma começou. */
export function partidaAtual(sala: Sala): number {
  let n = 0
  while (pronta(sala.partidas?.[n + 1])) n++
  return n
}

/** Número da partida ainda sem fim, ou 0. */
export function emAndamento(sala: Sala): number {
  const n = partidaAtual(sala)
  const p = sala.partidas?.[n]
  if (!p || p.encerrada || p.desistencia?.[0] || p.desistencia?.[1]) return 0
  try {
    return refazer(p).estado.resultado ? 0 : n
  } catch {
    return 0
  }
}

const zerado = (partida: number): Local => ({ partida, visto: 0, rascunho: { passo: 0, jogadas: [] } })

/** Partida nova (revanche) descarta o que era da anterior. */
export function ajustarLocal(sala: Sala, local: Local): Local {
  const n = partidaAtual(sala)
  return local.partida === n ? local : zerado(n)
}

/** Ao abrir o app no meio da partida: mantém o rascunho e não repete as revelações passadas. */
export function retomarLocal(sala: Sala, salvo: Local | null, versao: string): Local {
  const local = ajustarLocal(sala, salvo ?? zerado(0))
  if (local.partida === 0 || sala.versaoMotor !== versao) return local
  try {
    return { ...local, visto: refazer(sala.partidas![local.partida]!).passo - 1 }
  } catch {
    return local
  }
}

function revanche(sala: Sala, eu: Lado, n: number): Revanche {
  if (sala.saiu?.[outroLado(eu)]) return 'indisponivel'
  const decks = sala.partidas?.[n + 1]?.decks
  if (decks?.[eu]) return 'eu'
  return decks?.[outroLado(eu)] ? 'oponente' : 'nao'
}

/** Aplica o rascunho; jogada que deixou de valer é ignorada com as seguintes. */
function comRascunho(estado: Estado, eu: Lado, passo: number, local: Local): Estado {
  if (local.rascunho.passo !== passo) return estado
  try {
    return local.rascunho.jogadas.reduce((e, j) => aplicar(e, { ...j, jogador: eu }), estado)
  } catch {
    return estado
  }
}

/** Fim por fora do motor. O resultado do jogo, quando existe, sempre vale mais. */
function interrupcao(p: Partida, r: Replay): { desistiu: Lado } | { motivo: MotivoEncerramento | 'desistencia-dupla' } | null {
  if (r.estado.resultado) return null
  if (p.desistencia?.[0] && p.desistencia[1]) return { motivo: 'desistencia-dupla' }
  if (p.desistencia?.[0]) return { desistiu: 0 }
  if (p.desistencia?.[1]) return { desistiu: 1 }
  return p.encerrada ? { motivo: p.encerrada.motivo } : null
}

export function ver(sala: Sala, eu: Lado, localBruto: Local, versao: string): Visao {
  const oponente = outroLado(eu)
  const local = ajustarLocal(sala, localBruto)
  const n = local.partida
  const [j0, j1] = [sala.jogadores[0], sala.jogadores[1]]
  if (n === 0 || !j0 || !j1) return { fase: 'lobby', oponente: sala.jogadores[oponente]?.apelido ?? null }

  const base: Base = { eu, nomes: [nomePadrao(j0.apelido, 0), nomePadrao(j1.apelido, 1)], versos: [j0.verso, j1.verso], partida: n }
  const p = sala.partidas![n]!
  const incompativel = (): Visao =>
    p.encerrada
      ? { ...base, fase: 'encerrada', motivo: p.encerrada.motivo, revanche: 'indisponivel' }
      : { ...base, fase: 'incompativel' }
  if (sala.versaoMotor !== versao) return incompativel()

  let r: Replay
  try {
    r = refazer(p)
    // revelações pendentes aparecem uma a uma, mesmo que o oponente já esteja mais à frente
    if (local.visto < r.passo - 1) {
      const passo = local.visto + 1
      const { antes, quadros } = refazer(p, passo)
      return { ...base, fase: 'revelando', antes: antes!, quadros, passo }
    }
    const { estado, passo, faltam } = r
    const fora = interrupcao(p, r)
    if (fora && 'motivo' in fora) return { ...base, fase: 'encerrada', motivo: fora.motivo, revanche: revanche(sala, eu, n) }
    if (fora) return { ...base, fase: 'fim', estado: aplicar(estado, { tipo: 'desistir', jogador: fora.desistiu }), revanche: revanche(sala, eu, n) }
    if (estado.resultado) return { ...base, fase: 'fim', estado, revanche: revanche(sala, eu, n) }

    if (estado.aguardando) {
      return faltam.includes(eu)
        ? { ...base, fase: 'escolhendo', estado, passo }
        : { ...base, fase: 'aguardando', estado, passo, motivo: 'escolha' }
    }
    if (faltam.includes(eu)) {
      return { ...base, fase: 'planejando', estado: comRascunho(estado, eu, passo, local), passo, oponenteConfirmou: !faltam.includes(oponente) }
    }
    const minhas = paraAcoes(estado, eu, r.confirmadas[eu]!)
    return { ...base, fase: 'aguardando', estado: minhas.reduce(aplicar, estado), passo, motivo: 'turno' }
  } catch (err) {
    if (err instanceof ErroDeReplay) return incompativel()
    throw err
  }
}

// ---------- o que o jogador faz ----------

/** Jogar, mover ou desfazer: só muda o rascunho. Lança Error com o motivo do motor se for inválido. */
export function planejar(v: Visao, local: Local, a: Acao): Local {
  if (v.fase !== 'planejando') throw new Error('não é hora de planejar')
  if (a.jogador !== v.eu) throw new Error('não é a vez desse jogador')
  if (a.tipo !== 'jogar' && a.tipo !== 'mover' && a.tipo !== 'desfazer') throw new Error('não é uma jogada')
  const jogadas = aplicar(v.estado, a).jogadores[v.eu].jogadas
  return { ...local, partida: v.partida, rascunho: { passo: v.passo, jogadas } }
}

export type Envio = { partida: number; passo: number; acao: AcaoOnline }

/** O que gravar ao confirmar o turno. */
export function confirmar(v: Visao): Envio {
  if (v.fase !== 'planejando') throw new Error('não é hora de confirmar')
  return { partida: v.partida, passo: v.passo, acao: { t: 'turno', jogadas: v.estado.jogadores[v.eu].jogadas } }
}

/** Voltar atrás na confirmação: as jogadas confirmadas viram o rascunho de novo. */
export function reabrir(v: Visao, local: Local): Local {
  if (v.fase !== 'aguardando' || v.motivo !== 'turno') throw new Error('não há confirmação para desfazer')
  return { ...local, partida: v.partida, rascunho: { passo: v.passo, jogadas: v.estado.jogadores[v.eu].jogadas } }
}

/**
 * A sala enquanto a minha confirmação não chega ao servidor. O oponente ainda pode desfazer a dele, então
 * a ação dele fica de fora: senão eu veria a revelação de um turno que pode mudar.
 */
export function enquantoEnvia(sala: Sala, eu: Lado, envio: { partida: number; passo: number }): Sala {
  const p = sala.partidas?.[envio.partida]
  const acoes = p?.acoes?.[envio.passo]
  if (!acoes) return sala
  const minhas = { [eu]: acoes[eu] }
  return {
    ...sala,
    partidas: { ...sala.partidas, [envio.partida]: { ...p, acoes: { ...p.acoes, [envio.passo]: minhas } } },
  }
}

/** O que gravar ao responder a escolha (Sabo, Vegapunk). O motor confere a resposta antes. */
export function escolher(v: Visao, uids: string[]): Envio {
  if (v.fase !== 'escolhendo') throw new Error('não há escolha pendente')
  aplicar(v.estado, { tipo: 'escolher', jogador: v.eu, uids })
  return { partida: v.partida, passo: v.passo, acao: { t: 'escolha', uids } }
}

/** A revelação terminou ou foi pulada. */
export function depoisDaRevelacao(v: Visao, local: Local): Local {
  return v.fase === 'revelando' ? { ...local, partida: v.partida, visto: v.passo } : local
}

// ---------- oponente ausente e saída ----------

export type Ausencia = 'presente' | 'desconectado' | 'pode-encerrar'

/** `agora` é a hora do servidor, a mesma das presenças. */
export function ausencia(sala: Sala, eu: Lado, agora: number): Ausencia {
  const p = sala.presenca?.[outroLado(eu)]
  if (!p || p.online) return 'presente'
  return agora - p.em >= AUSENCIA_MS ? 'pode-encerrar' : 'desconectado'
}

/** Ao sair: quem sai por último (ou estava sozinho) apaga a sala. */
export function aoSair(sala: Sala, eu: Lado): 'apagar' | 'marcar' {
  const oponente = outroLado(eu)
  return !sala.jogadores[oponente] || sala.saiu?.[oponente] ? 'apagar' : 'marcar'
}
