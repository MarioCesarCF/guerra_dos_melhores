import { describe, expect, it } from 'vitest'
import { aplicar, custo, totais } from '../../src/motor'
import { cena, de, joga, p } from './cena'
import { ateTurno, energia, naMao, noCampo, partida, turno } from './util'

const ids = (e: ReturnType<typeof cena>, local: number, lado?: 0 | 1) =>
  Object.values(e.cartas).filter((c) => c.zona === 'campo' && c.local === local && (lado === undefined || c.dono === lado)).map((c) => c.cartaId)

describe('locais que agem ao aparecer', () => {
  it('Wano: +3 de energia no turno em que aparece', () => {
    const e = turno(partida({ locais: ['ruinas', 'wano', 'ruinas'] }))
    expect(e.turno).toBe(2)
    expect(e.jogadores[0].energia).toBe(5)
    expect(turno(e).jogadores[0].energia).toBe(3)
  })

  it('Ilha dos Homens-Peixe: dois Homens Peixe de cada lado', () => {
    const e = turno(partida({ locais: ['ruinas', 'ilha-dos-homens-peixe', 'ruinas'] }))
    expect(ids(e, 1, 0)).toEqual(['homem-peixe', 'homem-peixe'])
    expect(ids(e, 1, 1)).toEqual(['homem-peixe', 'homem-peixe'])
  })

  it('Little Garden: um Gigante para cada jogador, com arte sorteada', () => {
    const e = turno(partida({ locais: ['ruinas', 'little-garden', 'ruinas'] }))
    const gigantes = Object.values(e.cartas).filter((c) => c.cartaId === 'gigante')
    expect(gigantes.map((g) => g.dono).sort()).toEqual([0, 1])
    expect(gigantes.every((g) => g.arte === 0 || g.arte === 1)).toBe(true)
  })
})

describe('locais com efeito no fim de um turno', () => {
  it('Enies Lobby: no fim do turno em que aparece, cada jogador descarta uma carta aleatória', () => {
    const e = turno(partida({ locais: ['enies-lobby', 'ruinas', 'ruinas'] }))
    expect(e.jogadores[0].descarte).toHaveLength(1)
    expect(e.jogadores[1].descarte).toHaveLength(1)
    expect(turno(e).jogadores[0].descarte).toHaveLength(1)
  })

  it('Marineford: no fim do 3º turno põe uma carta do deck de cada jogador, com Ao Revelar', () => {
    const e = partida({ locais: ['ruinas', 'ruinas', 'marineford'], decks: [Array(12).fill('sanji'), Array(12).fill('alvida')] })
    const s = ateTurno(e, 4)
    expect(ids(s, 2, 0)).toEqual(['sanji'])
    expect(ids(s, 2, 1)).toEqual(['alvida'])
  })

  it('Impel Down: cartas no local perdem 1 de Poder todo turno, a partir do turno em que entram', () => {
    let e = cena(['impel-down', 'ruinas', 'ruinas'])
    let a: string
    ;[e, a] = joga(e, 0, 'oars', 0)
    expect(p(e, a)).toBe(12)
    expect(p(turno(e), a)).toBe(11)
  })

  it('Onigashima: no fim do 4º turno vira Ruínas, destrói as cartas e continua contando', () => {
    const e = partida({ locais: ['onigashima', 'ruinas', 'ruinas'] })
    const a = noCampo(e, 0, 'oars', 0)
    const s = ateTurno(e, 5)
    expect(s.locais[0]).toMatchObject({ cartaId: 'ruinas', removido: false })
    expect(de(s, a).zona).toBe('descarte')
  })

  it('Dressrosa: no fim do 5º turno uma carta de cada jogador vira Boneco', () => {
    const e = partida({ locais: ['dressrosa', 'ruinas', 'ruinas'] })
    const a = noCampo(e, 0, 'oars', 0)
    const b = noCampo(e, 1, 'zoro', 0)
    const s = ateTurno(e, 6)
    expect([de(s, a).cartaId, de(s, b).cartaId]).toEqual(['boneco', 'boneco'])
  })
})

describe('locais passivos', () => {
  it('Baratie +1, Punk Hazard −2', () => {
    const e = cena(['baratie', 'punk-hazard', 'ruinas'])
    const a = noCampo(e, 0, 'alvida', 0)
    const b = noCampo(e, 0, 'alvida', 1)
    expect([p(e, a), p(e, b)]).toEqual([4, 1])
  })

  it('Skypiea: cartas jogadas lá custam 1 a menos', () => {
    const e = cena(['skypiea', 'ruinas', 'ruinas'])
    const m = naMao(e, 0, 'oars')
    expect([custo(e, m, 0), custo(e, m, 1)]).toEqual([4, 5])
  })

  it('Coliseu: só uma carta de cada jogador', () => {
    let e = cena(['coliseu', 'ruinas', 'ruinas'])
    ;[e] = joga(e, 0, 'alvida', 0)
    energia(e)
    const u = naMao(e, 0, 'alvida')
    expect(() => aplicar(e, { tipo: 'jogar', jogador: 0, uid: u, local: 0 })).toThrow('local cheio')
  })

  it('Calm Belt: carta jogada lá fica com Poder 1', () => {
    const [s, a] = joga(cena(['calm-belt', 'ruinas', 'ruinas']), 0, 'oars', 0)
    expect(p(s, a)).toBe(1)
  })

  it('Amazon Lily: cartas de custo até 3 jogadas lá ficam com Poder 2 e sem efeito', () => {
    const e = cena(['amazon-lily', 'ruinas', 'ruinas'])
    const alvo = noCampo(e, 1, 'oars', 0)
    const [s, u] = joga(e, 0, 'usopp', 0)
    expect(p(s, u)).toBe(2)
    expect(p(s, alvo)).toBe(13)
    const [s2, o] = joga(s, 0, 'oars', 0)
    expect(p(s2, o)).toBe(13)
  })

  it('Thriller Bark: a primeira carta de cada jogador jogada lá é destruída', () => {
    let e = cena(['thriller-bark', 'ruinas', 'ruinas'])
    let a: string
    ;[e, a] = joga(e, 0, 'alvida', 0)
    expect(de(e, a).zona).toBe('descarte')
    let b: string
    ;[e, b] = joga(e, 0, 'alvida', 0)
    expect(de(e, b).zona).toBe('campo')
  })

  it('Arlong Park: Constantes não funcionam lá', () => {
    const e = cena(['arlong-park', 'ruinas', 'ruinas'])
    noCampo(e, 0, 'caesar', 0)
    const a = noCampo(e, 1, 'alvida', 0)
    expect(p(e, a)).toBe(3)
  })

  it('Loguetown: Ao Revelar acontece duas vezes', () => {
    const e = cena(['loguetown', 'ruinas', 'ruinas'])
    const a = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'usopp', 0)
    expect(p(s, a)).toBe(7)
  })

  it('Laugh Tale: quem vence lá ganha +4 nos outros dois locais', () => {
    const e = cena(['laugh-tale', 'ruinas', 'ruinas'])
    noCampo(e, 0, 'alvida', 0)
    expect(totais(e)).toEqual([[3, 0], [4, 0], [4, 0]])
  })

  it('Zou: no começo de cada turno troca de posição com outro local; as cartas ficam', () => {
    const e = partida({ locais: ['zou', 'ruinas', 'baratie'] })
    const a = noCampo(e, 0, 'alvida', 0) // embaixo do Zou
    const s = turno(e)
    const zou = s.locais[0]!
    expect(zou.posicao).not.toBe(0)
    // a carta continua na coluna da esquerda, agora sob o outro local
    const col = s.cartas[a]!.local!
    expect(s.locais[col]!.posicao).toBe(0)
    expect(col).not.toBe(0)
  })
})
