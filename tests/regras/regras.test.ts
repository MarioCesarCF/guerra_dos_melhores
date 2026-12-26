import { readFileSync } from 'node:fs'
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import type { RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { endAt, get, orderByChild, query, ref, serverTimestamp, set, update } from 'firebase/database'
import type { Database } from 'firebase/database'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { sortearDeck } from '../../src/dados/decks'
import type { Conexao } from '../../src/online/firebase'
import { manterPresenca } from '../../src/online/presenca'
import {
  criarSala, desistir, encerrar, desfazerAcao, entrarNaSala, enviarAcao, lerSala, limiteDaLimpeza, limparAntigas, observarSala, pedirRevanche, sairDaSala,
} from '../../src/online/salas'
import type { Envio } from '../../src/online/sessao'
import { partidaAtual, retomarLocal, ver } from '../../src/online/sessao'
import type { Sala } from '../../src/online/tipos'

const V = 'v1'
const HORA = 3600_000
const ana = { apelido: 'Ana', verso: 'merry' as const }
const beto = { apelido: 'Beto', verso: 'caveira' as const }
const deck = sortearDeck(1)

let amb: RulesTestEnvironment
let [a, b, x] = [] as unknown as [Conexao, Conexao, Conexao]

const conexao = (uid: string): Conexao => ({ uid, db: amb.authenticatedContext(uid).database() as unknown as Database })

beforeAll(async () => {
  amb = await initializeTestEnvironment({
    projectId: 'demo-guerra',
    database: { host: '127.0.0.1', port: 9000, rules: readFileSync('database.rules.json', 'utf8') },
  })
})
afterAll(() => amb.cleanup())
beforeEach(async () => {
  await amb.clearDatabase()
  ;[a, b, x] = [conexao('a'), conexao('b'), conexao('x')]
})

/** Lê ou grava ignorando as regras. */
async function semRegras<T>(f: (db: Database) => Promise<T>): Promise<T> {
  let r!: T
  await amb.withSecurityRulesDisabled(async (ctx) => {
    r = await f(ctx.database() as unknown as Database)
  })
  return r
}
const cru = (caminho: string) => semRegras(async (db) => (await get(ref(db, caminho))).val() as unknown)
const forcar = (caminho: string, v: unknown) => semRegras((db) => set(ref(db, caminho), v))
const em = (c: Conexao, caminho: string) => ref(c.db, caminho)

async function sala2(): Promise<string> {
  const codigo = await criarSala(a, ana, deck, V)
  await entrarNaSala(b, codigo, beto, sortearDeck(2), V)
  return codigo
}
const turno = (passo: number, partida = 1): Envio => ({ partida, passo, acao: { t: 'turno', jogadas: [] } })

describe('criar e entrar', () => {
  it('cria, entra e os dois veem a mesma partida pronta', async () => {
    const codigo = await sala2()
    const [sa, sb] = [(await lerSala(a, codigo))!, (await lerSala(b, codigo))!]
    expect(sa).toEqual(sb)
    expect(partidaAtual(sa)).toBe(1)
    expect(ver(sa, 1, retomarLocal(sa, null, V), V)).toMatchObject({ fase: 'planejando', nomes: ['Ana', 'Beto'] })
  })
  it('voltar para a própria sala devolve o mesmo lado, mesmo com outra versão', async () => {
    const codigo = await sala2()
    expect(await entrarNaSala(a, codigo, ana, deck, V)).toBe(0)
    expect(await entrarNaSala(b, codigo, beto, deck, 'v2')).toBe(1)
  })
  it('explica por que não deu para entrar', async () => {
    const sozinha = await criarSala(a, ana, deck, V)
    await expect(entrarNaSala(b, sozinha, beto, deck, 'v2')).rejects.toMatchObject({ motivo: 'versao' })
    await expect(entrarNaSala(b, 'ZZZZZZ', beto, deck, V)).rejects.toMatchObject({ motivo: 'inexistente' })
    await expect(entrarNaSala(x, await sala2(), beto, deck, V)).rejects.toMatchObject({ motivo: 'cheia' })
  })
  it('não dá para criar por cima de uma sala nem em nome de outro', async () => {
    const codigo = await sala2()
    const nova = (uid: string) => ({ criadaEm: serverTimestamp(), versaoMotor: V, jogadores: { 0: { uid, ...ana } } })
    const indice = { criadaEm: serverTimestamp(), versaoMotor: V }
    await assertFails(update(em(x, '/'), { [`salas/${codigo}`]: nova('x'), [`indice/${codigo}`]: indice }))
    await assertFails(update(em(x, '/'), { 'salas/AAAAAA': nova('a'), 'indice/AAAAAA': indice }))
    await assertFails(set(em(x, 'salas/AAAAAA'), nova('x'))) // sem índice, a limpeza nunca a acharia
    await assertSucceeds(update(em(x, '/'), { 'salas/AAAAAA': nova('x'), 'indice/AAAAAA': indice }))
  })
})

describe('terceiro aparelho', () => {
  it('não lê, não lista e não grava', async () => {
    const codigo = await sala2()
    await assertFails(get(em(x, `salas/${codigo}`)))
    await assertFails(get(em(x, 'salas')))
    await assertFails(get(em(x, 'indice')))
    await assertFails(enviarAcao(x, codigo, 0, turno(1)))
    await assertFails(desistir(x, codigo, 0, 1))
    await assertFails(encerrar(x, codigo, 0, 1, 'versao'))
    await assertFails(set(em(x, `salas/${codigo}/jogadores/1`), { uid: 'x', ...beto }))
    await assertFails(update(em(x, '/'), { [`salas/${codigo}`]: null, [`indice/${codigo}`]: null }))
    const anonimo = amb.unauthenticatedContext().database() as unknown as Database
    await assertFails(get(ref(anonimo, `indice/${codigo}`)))
  })
})

describe('durante a partida', () => {
  it('cada um grava só as suas ações, uma vez cada', async () => {
    const codigo = await sala2()
    await assertSucceeds(enviarAcao(a, codigo, 0, turno(1)))
    await assertFails(enviarAcao(a, codigo, 0, turno(1)))
    await assertFails(enviarAcao(a, codigo, 1, turno(1)))
    await assertSucceeds(enviarAcao(b, codigo, 1, turno(1)))
  })
  it('desfaz a própria confirmação só enquanto o outro não confirmou', async () => {
    const codigo = await sala2()
    await enviarAcao(a, codigo, 0, turno(1))
    await assertFails(desfazerAcao(b, codigo, 0, 1, 1))
    await assertSucceeds(desfazerAcao(a, codigo, 0, 1, 1))
    await assertSucceeds(enviarAcao(a, codigo, 0, turno(1)))
    await enviarAcao(b, codigo, 1, turno(1))
    await assertFails(desfazerAcao(a, codigo, 0, 1, 1))
    await assertFails(desfazerAcao(b, codigo, 1, 1, 1))
  })
  it('a resposta a uma escolha não se desfaz', async () => {
    const codigo = await sala2()
    await enviarAcao(a, codigo, 0, { partida: 1, passo: 1, acao: { t: 'escolha', uids: [] } })
    await assertFails(desfazerAcao(a, codigo, 0, 1, 1))
  })
  it('seed, decks, jogadores e texto gigante são recusados', async () => {
    const codigo = await sala2()
    await assertFails(set(em(a, `salas/${codigo}/partidas/1/seed`), 7))
    await assertFails(set(em(b, `salas/${codigo}/partidas/2/seed`), 7))
    await assertFails(set(em(b, `salas/${codigo}/partidas/1/decks/1`), '[]'))
    await assertFails(set(em(b, `salas/${codigo}/jogadores/1/apelido`), 'Outro'))
    await assertFails(set(em(a, `salas/${codigo}/partidas/1/acoes/1/0`), 'x'.repeat(4001)))
    await assertFails(set(em(a, `salas/${codigo}/qualquer`), 1))
  })
  it('não aceita ação antes dos dois decks nem depois da desistência', async () => {
    const sozinha = await criarSala(a, ana, deck, V)
    await assertFails(enviarAcao(a, sozinha, 0, turno(1)))
    const codigo = await sala2()
    await assertFails(desistir(a, codigo, 1, 1))
    await assertSucceeds(desistir(a, codigo, 0, 1))
    await assertFails(enviarAcao(b, codigo, 1, turno(1)))
  })
  it('encerra por ausência só com o outro fora há 5 minutos', async () => {
    const codigo = await sala2()
    await assertFails(encerrar(a, codigo, 0, 1, 'ausencia'))
    await forcar(`salas/${codigo}/presenca/1`, { online: false, em: Date.now() - 4 * 60_000 })
    await assertFails(encerrar(a, codigo, 0, 1, 'ausencia'))
    await forcar(`salas/${codigo}/presenca/1`, { online: true, em: Date.now() - 6 * 60_000 })
    await assertFails(encerrar(a, codigo, 0, 1, 'ausencia'))
    await forcar(`salas/${codigo}/presenca/1`, { online: false, em: Date.now() - 6 * 60_000 })
    await assertFails(encerrar(a, codigo, 1, 1, 'ausencia'))
    await assertSucceeds(encerrar(a, codigo, 0, 1, 'ausencia'))
  })
  it('encerra por versão a qualquer momento', async () => {
    await assertSucceeds(encerrar(b, await sala2(), 1, 1, 'versao'))
  })
  it('revanche começa quando os dois aceitam', async () => {
    const codigo = await sala2()
    await desistir(b, codigo, 1, 1)
    await pedirRevanche(b, codigo, 1, 1, sortearDeck(3))
    expect(partidaAtual((await lerSala(a, codigo))!)).toBe(1)
    await pedirRevanche(a, codigo, 0, 1, sortearDeck(4))
    expect(partidaAtual((await lerSala(a, codigo))!)).toBe(2)
    await assertSucceeds(enviarAcao(b, codigo, 1, turno(1, 2)))
  })
})

describe('presença', () => {
  it('marca entrada e saída, e se corrige se for dada como ausente', async () => {
    const codigo = await sala2()
    const parar = manterPresenca(b, codigo, 1, () => {})
    const online = () => cru(`salas/${codigo}/presenca/1/online`)
    await expect.poll(online).toBe(true)
    await forcar(`salas/${codigo}/presenca/1`, { online: false, em: 1 })
    await expect.poll(online).toBe(true)
    await parar()
    expect(await online()).toBe(false)
    await assertFails(set(em(a, `salas/${codigo}/presenca/1`), { online: false, em: serverTimestamp() }))
    await assertFails(set(em(b, `salas/${codigo}/presenca/1`), { online: false, em: 1 }))
  })
})

describe('sair e limpar', () => {
  it('a sala some quando os dois saem, e quem observa é avisado', async () => {
    const codigo = await sala2()
    const vistos: (Sala | null)[] = []
    const parar = observarSala(a, codigo, (s) => vistos.push(s))
    await sairDaSala(a, codigo, 0)
    expect(await cru(`salas/${codigo}/saiu/0`)).toBe(true)
    await sairDaSala(b, codigo, 1)
    expect(await cru('/')).toBeNull()
    await expect.poll(() => vistos.at(-1)).toBeNull()
    parar()
  })
  it('quem estava sozinho apaga na hora', async () => {
    await sairDaSala(a, await criarSala(a, ana, deck, V), 0)
    expect(await cru('/')).toBeNull()
  })
  it('qualquer um limpa as de mais de 24 h, e só elas', async () => {
    const [velha, nova] = [await sala2(), await sala2()]
    for (const [codigo, horas] of [[velha, 25.1], [nova, 23.9]] as const) {
      await forcar(`salas/${codigo}/criadaEm`, Date.now() - horas * HORA)
      await forcar(`indice/${codigo}/criadaEm`, Date.now() - horas * HORA)
    }
    const listar = (limite: number) => get(query(em(x, 'indice'), orderByChild('criadaEm'), endAt(limite)))
    await assertFails(listar(limiteDaLimpeza(Date.now()) + HORA))
    await assertFails(listar(Date.now()))
    await assertSucceeds(listar(limiteDaLimpeza(Date.now())))
    await assertFails(update(em(x, '/'), { [`salas/${nova}`]: null, [`indice/${nova}`]: null }))
    await limparAntigas(x)
    expect(Object.keys((await cru('salas')) as object)).toEqual([nova])
    expect(Object.keys((await cru('indice')) as object)).toEqual([nova])
  })
})
