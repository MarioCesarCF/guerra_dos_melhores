// Operações da sala no Realtime Database. O que cada um pode fazer é garantido por `database.rules.json`.
import {
  endAt, get, limitToFirst, onValue, orderByChild, query, ref, serverTimestamp, set, update,
} from 'firebase/database'
import { novaSeed } from '../dados/decks'
import type { Lado } from '../motor'
import type { Verso } from '../ui/sessao'
import { gerarCodigo } from './codigo'
import type { Conexao } from './firebase'
import { aoSair, emAndamento, meuLado } from './sessao'
import type { Envio } from './sessao'
import { acaoParaTexto, deckParaTexto } from './tipos'
import type { MotivoEncerramento, Sala } from './tipos'

export type MotivoSala = 'inexistente' | 'cheia' | 'versao' | 'sem-codigo'

const MENSAGENS: Record<MotivoSala, string> = {
  inexistente: 'Sala não encontrada. Confira o código.',
  cheia: 'Esta sala já tem dois jogadores.',
  versao: 'Os dois celulares estão com versões diferentes do jogo. Fechem e abram o app para atualizar.',
  'sem-codigo': 'Não foi possível criar a sala. Tente de novo.',
}

export class ErroDeSala extends Error {
  readonly motivo: MotivoSala
  constructor(motivo: MotivoSala) {
    super(MENSAGENS[motivo])
    this.motivo = motivo
  }
}

export type Perfil = { apelido: string; verso: Verso }

const HORA_MS = 60 * 60 * 1000
const TENTATIVAS = 5

const negado = (err: unknown) => /permission.denied/i.test(`${(err as { code?: string }).code} ${(err as Error).message}`)

/** Cria a sala com este aparelho no lado 0 e devolve o código. */
export async function criarSala(c: Conexao, perfil: Perfil, deck: string[], versaoMotor: string): Promise<string> {
  void limparAntigas(c)
  for (let i = 0; i < TENTATIVAS; i++) {
    const codigo = gerarCodigo()
    try {
      await update(ref(c.db), {
        [`indice/${codigo}`]: { criadaEm: serverTimestamp(), versaoMotor },
        [`salas/${codigo}`]: {
          criadaEm: serverTimestamp(),
          versaoMotor,
          jogadores: { 0: { uid: c.uid, ...perfil } },
          partidas: { 1: { seed: novaSeed(), decks: { 0: deckParaTexto(deck) } } },
        },
      })
      return codigo
    } catch (err) {
      if (!negado(err)) throw err // negado: o código já está em uso
    }
  }
  throw new ErroDeSala('sem-codigo')
}

/** Lê a sala se este aparelho participa dela; null se não participa ou se ela não existe. */
export async function lerSala(c: Conexao, codigo: string): Promise<Sala | null> {
  try {
    return (await get(ref(c.db, `salas/${codigo}`))).val() as Sala | null
  } catch (err) {
    if (negado(err)) return null
    throw err
  }
}

/** Ocupa a vaga, ou volta para a sala se já participa. Devolve o lado. */
export async function entrarNaSala(c: Conexao, codigo: string, perfil: Perfil, deck: string[], versaoMotor: string): Promise<Lado> {
  const indice = (await get(ref(c.db, `indice/${codigo}`))).val() as { versaoMotor: string } | null
  if (!indice) throw new ErroDeSala('inexistente')
  const minha = await lerSala(c, codigo)
  const lado = minha && meuLado(minha, c.uid)
  if (lado !== null) return lado
  if (indice.versaoMotor !== versaoMotor) throw new ErroDeSala('versao')
  try {
    await update(ref(c.db, `salas/${codigo}`), {
      'jogadores/1': { uid: c.uid, ...perfil },
      'partidas/1/decks/1': deckParaTexto(deck),
    })
    return 1
  } catch (err) {
    throw negado(err) ? new ErroDeSala('cheia') : err
  }
}

/** Chama `aoMudar` a cada mudança; null quando a sala deixou de existir. Devolve a função que para. */
export function observarSala(c: Conexao, codigo: string, aoMudar: (s: Sala | null) => void): () => void {
  return onValue(
    ref(c.db, `salas/${codigo}`),
    (foto) => aoMudar(foto.val() as Sala | null),
    // apagada a sala, ninguém mais participa dela e a leitura passa a ser negada
    () => aoMudar(null),
  )
}

const daPartida = (codigo: string, n: number) => `salas/${codigo}/partidas/${n}`

export function enviarAcao(c: Conexao, codigo: string, eu: Lado, e: Envio): Promise<void> {
  return set(ref(c.db, `${daPartida(codigo, e.partida)}/acoes/${e.passo}/${eu}`), acaoParaTexto(e.acao))
}

/** Apaga a minha confirmação do turno. O banco recusa se o oponente já confirmou. */
export function desfazerAcao(c: Conexao, codigo: string, eu: Lado, partida: number, passo: number): Promise<void> {
  return set(ref(c.db, `${daPartida(codigo, partida)}/acoes/${passo}/${eu}`), null)
}

export function desistir(c: Conexao, codigo: string, eu: Lado, partida: number): Promise<void> {
  return set(ref(c.db, `${daPartida(codigo, partida)}/desistencia/${eu}`), true)
}

export function encerrar(c: Conexao, codigo: string, eu: Lado, partida: number, motivo: MotivoEncerramento): Promise<void> {
  return set(ref(c.db, `${daPartida(codigo, partida)}/encerrada`), { por: eu, motivo })
}

/** Aceitar a revanche é gravar o deck da partida seguinte; ela começa quando os dois gravarem. */
export function pedirRevanche(c: Conexao, codigo: string, eu: Lado, partidaAnterior: number, deck: string[]): Promise<void> {
  return update(ref(c.db, daPartida(codigo, partidaAnterior + 1)), {
    [`decks/${eu}`]: deckParaTexto(deck),
    ...(eu === 0 ? { seed: novaSeed() } : {}),
  })
}

const apagar = (c: Conexao, codigo: string) =>
  update(ref(c.db), { [`indice/${codigo}`]: null, [`salas/${codigo}`]: null })

/** Quem sai por último apaga a sala. Pare a presença antes. */
export async function sairDaSala(c: Conexao, codigo: string, eu: Lado): Promise<void> {
  let sala = await lerSala(c, codigo)
  if (sala && aoSair(sala, eu) === 'marcar') {
    await set(ref(c.db, `salas/${codigo}/saiu/${eu}`), true)
    sala = await lerSala(c, codigo) // o outro pode ter saído ao mesmo tempo
  }
  if (sala && aoSair(sala, eu) === 'apagar') await apagar(c, codigo)
}

/** Larga a sala sem abri-la (ex.: para aceitar outro convite). Partida em andamento conta como desistência. */
export async function abandonar(c: Conexao, codigo: string): Promise<void> {
  const sala = await lerSala(c, codigo)
  const eu = sala && meuLado(sala, c.uid)
  if (!sala || eu === null) return
  const n = emAndamento(sala)
  if (n) await desistir(c, codigo, eu, n)
  await sairDaSala(c, codigo, eu)
}

/** Hora cheia de 24 h atrás. As regras do banco exigem exatamente este valor na consulta. */
export const limiteDaLimpeza = (agora: number) => agora - (agora % HORA_MS) - 24 * HORA_MS

/** Apaga salas com mais de 24 h (no máximo 25). É favor aos outros: falha em silêncio. */
export async function limparAntigas(c: Conexao): Promise<void> {
  try {
    const diferenca = await new Promise<number>((ok) =>
      onValue(ref(c.db, '.info/serverTimeOffset'), (f) => ok((f.val() as number | null) ?? 0), { onlyOnce: true }),
    )
    const limite = limiteDaLimpeza(Date.now() + diferenca)
    const antigas = await get(query(ref(c.db, 'indice'), orderByChild('criadaEm'), endAt(limite), limitToFirst(20)))
    await Promise.allSettled(Object.keys((antigas.val() as object | null) ?? {}).map((codigo) => apagar(c, codigo)))
  } catch {
    /* fica para a próxima sala criada */
  }
}
