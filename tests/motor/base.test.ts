import { describe, expect, it } from 'vitest'
import { aplicar, criarPartida, energiaRestante, motivoInvalido, vencedor } from '../../src/motor'
import type { Estado } from '../../src/motor'
import { acoes, ateTurno, energia, naMao, noCampo, partida, turno, zona } from './util'

describe('início da partida', () => {
  it('3 locais, 3 cartas iniciais + compra no turno 1, energia 1, primeiro local revelado', () => {
    const e = partida()
    expect(e.turno).toBe(1)
    expect(e.locais).toHaveLength(3)
    expect(e.locais.map((l) => l.revelado)).toEqual([true, false, false])
    expect(e.jogadores[0].mao).toHaveLength(4)
    expect(e.jogadores[1].mao).toHaveLength(4)
    expect(e.jogadores[0].deck).toHaveLength(8)
    expect(e.jogadores[0].energia).toBe(1)
  })

  it('sorteia 3 locais diferentes, sem Ruínas', () => {
    for (let seed = 1; seed < 40; seed++) {
      const e = criarPartida({ seed, decks: [Array(12).fill('alvida'), Array(12).fill('alvida')] })
      const ids = e.locais.map((l) => l.cartaId)
      expect(new Set(ids).size).toBe(3)
      expect(ids).not.toContain('ruinas')
    }
  })

  it('locais são revelados um por turno nos 3 primeiros turnos', () => {
    const e = ateTurno(partida(), 3)
    expect(e.locais.every((l) => l.revelado)).toBe(true)
  })
})

describe('energia e compra', () => {
  it('energia é igual ao turno e a sobra não acumula', () => {
    let e = partida()
    e = turno(e) // não gastou nada no turno 1
    expect(e.turno).toBe(2)
    expect(e.jogadores[0].energia).toBe(2)
  })

  it('não deixa jogar sem energia e desconta o custo das jogadas pendentes', () => {
    const e = partida()
    const oars = naMao(e, 0, 'oars') // custo 5
    expect(motivoInvalido(e, { tipo: 'jogar', jogador: 0, uid: oars, local: 0 })).toBe('energia insuficiente')
    const alvida = e.jogadores[0].mao[0]!
    const s = aplicar(e, { tipo: 'jogar', jogador: 0, uid: alvida, local: 0 })
    expect(energiaRestante(s, 0)).toBe(1) // Alvida custa 0
  })

  it('com o deck vazio o jogador só deixa de comprar', () => {
    let e = partida()
    e.jogadores[0].deck = []
    e = turno(e)
    expect(e.jogadores[0].mao).toHaveLength(4)
    expect(e.jogadores[1].mao).toHaveLength(5)
  })
})

describe('jogar cartas', () => {
  it('limite de 4 cartas por jogador em cada local', () => {
    let e = energia(partida())
    const mao = e.jogadores[0].mao
    e = acoes(e, ...mao.map((uid) => ({ tipo: 'jogar' as const, jogador: 0 as const, uid, local: 0 })))
    const quinta = naMao(e, 0, 'alvida')
    expect(motivoInvalido(e, { tipo: 'jogar', jogador: 0, uid: quinta, local: 0 })).toBe('local cheio')
  })

  it('pode jogar em local ainda não revelado', () => {
    const e = partida()
    const uid = e.jogadores[0].mao[0]!
    expect(motivoInvalido(e, { tipo: 'jogar', jogador: 0, uid, local: 2 })).toBeNull()
  })

  it('carta jogada entra revelada depois que os dois confirmam', () => {
    const e = partida()
    const uid = e.jogadores[0].mao[0]!
    let s = aplicar(e, { tipo: 'jogar', jogador: 0, uid, local: 1 })
    s = aplicar(s, { tipo: 'confirmar', jogador: 0 })
    expect(zona(s, uid)).toBe('mao') // o outro ainda não confirmou
    s = aplicar(s, { tipo: 'confirmar', jogador: 1 })
    expect(s.cartas[uid]).toMatchObject({ zona: 'campo', local: 1, revelada: true })
  })

  it('reabrir desfaz a confirmação e mantém as jogadas, só enquanto o outro não confirma', () => {
    const e = partida()
    const uid = e.jogadores[0].mao[0]!
    const jogada = aplicar(e, { tipo: 'jogar', jogador: 0, uid, local: 0 })
    expect(() => aplicar(jogada, { tipo: 'reabrir', jogador: 0 })).toThrow('ainda não confirmou')
    const ok = aplicar(jogada, { tipo: 'confirmar', jogador: 0 })
    expect(aplicar(ok, { tipo: 'reabrir', jogador: 0 })).toEqual(jogada)
    const resolvido = aplicar(ok, { tipo: 'confirmar', jogador: 1 })
    expect(() => aplicar(resolvido, { tipo: 'reabrir', jogador: 0 })).toThrow('ainda não confirmou')
  })

  it('desfazer tira a última jogada pendente', () => {
    const e = partida()
    const uid = e.jogadores[0].mao[0]!
    const s = acoes(e, { tipo: 'jogar', jogador: 0, uid, local: 0 }, { tipo: 'desfazer', jogador: 0 })
    expect(s.jogadores[0].jogadas).toEqual([])
  })
})

describe('ordem de revelação', () => {
  it('quem está vencendo revela primeiro', () => {
    let e = partida()
    noCampo(e, 1, 'oars', 0) // jogador 1 lidera
    const a = e.jogadores[0].mao[0]!
    const b = e.jogadores[1].mao[0]!
    e = turno(e, [[a, 0]], [[b, 1]])
    expect(e.prioridade).toBe(1)
    const reveladas = e.log.filter((ev) => ev.t === 'revelou').map((ev) => (ev as { uid: string }).uid)
    expect(reveladas).toEqual([b, a])
  })
})

describe('fim da partida e desempate', () => {
  const placar = (montar: (e: Estado) => void) => {
    const e = partida()
    montar(e)
    return vencedor(e).vencedor
  }

  it('vence quem ganha 2 locais', () => {
    expect(placar((e) => { noCampo(e, 0, 'alvida', 0); noCampo(e, 0, 'alvida', 1); noCampo(e, 1, 'oars', 2) })).toBe(0)
  })

  it('1 a 1 com um empate: decide a soma do Poder', () => {
    expect(placar((e) => { noCampo(e, 0, 'alvida', 0); noCampo(e, 1, 'oars', 1) })).toBe(1)
  })

  it('1 vitória e 2 empates: vence quem ganhou o local', () => {
    expect(placar((e) => { noCampo(e, 0, 'alvida', 0) })).toBe(0)
  })

  it('3 locais empatados: decide a soma, e soma igual é empate', () => {
    expect(placar(() => {})).toBeNull()
  })

  it('a partida acaba depois do 6º turno com resultado', () => {
    const e = ateTurno(partida(), 6)
    expect(e.resultado).toBeNull()
    const fim = turno(e)
    expect(fim.resultado).toMatchObject({ motivo: 'normal', vencedor: null })
    expect(() => aplicar(fim, { tipo: 'confirmar', jogador: 0 })).toThrow('a partida acabou')
  })

  it('desistência dá a vitória ao outro', () => {
    const s = aplicar(partida(), { tipo: 'desistir', jogador: 0 })
    expect(s.resultado).toMatchObject({ vencedor: 1, motivo: 'desistencia' })
  })
})

describe('determinismo', () => {
  it('mesma seed e mesmas ações dão o mesmo estado', () => {
    const decks: [string[], string[]] = [
      ['luffy', 'zoro', 'nami', 'sanji', 'usopp', 'brook', 'franky', 'robin', 'jinbe', 'ace', 'alvida', 'oars'],
      ['kaido', 'shanks', 'akainu', 'kizaru', 'crocodile', 'law', 'big-mom', 'kuma', 'caesar', 'arlong', 'teach', 'kid'],
    ]
    const a = criarPartida({ seed: 42, decks })
    const b = criarPartida({ seed: 42, decks })
    expect(a).toEqual(b)
    expect(criarPartida({ seed: 43, decks })).not.toEqual(a)
  })
})
