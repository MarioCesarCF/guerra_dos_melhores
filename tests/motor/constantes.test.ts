import { describe, expect, it } from 'vitest'
import { aplicar, aplicarComQuadros, custo, totais } from '../../src/motor'
import { cena, de, joga, p } from './cena'
import { ateTurno, energia, naMao, noCampo, turno } from './util'

describe('Constantes de Poder', () => {
  it('Luffy: +5 se o oponente tem carta com 4 ou mais aqui', () => {
    const e = cena()
    const l = noCampo(e, 0, 'luffy', 0)
    expect(p(e, l)).toBe(3)
    noCampo(e, 1, 'oars', 0)
    expect(p(e, l)).toBe(8)
  })

  it('Jinbe: +2 às suas cartas no local à direita da mesa; na ponta não faz nada', () => {
    const e = cena()
    noCampo(e, 0, 'jinbe', 0)
    const dir = noCampo(e, 0, 'alvida', 1)
    const longe = noCampo(e, 0, 'alvida', 2)
    expect([p(e, dir), p(e, longe)]).toEqual([5, 3])
    const e2 = cena()
    noCampo(e2, 0, 'jinbe', 2)
    const a = noCampo(e2, 0, 'alvida', 1)
    expect(p(e2, a)).toBe(3)
  })

  it('Kid: +3 no total do local à direita', () => {
    const e = cena()
    noCampo(e, 0, 'kid', 0)
    expect(totais(e)[1]).toEqual([3, 0])
  })

  it('Caesar −1 nas outras do local; Shanks −1 em todas do oponente', () => {
    const e = cena()
    noCampo(e, 0, 'caesar', 0)
    const a = noCampo(e, 0, 'alvida', 0)
    const b = noCampo(e, 1, 'alvida', 0)
    noCampo(e, 0, 'shanks', 1)
    const c = noCampo(e, 1, 'alvida', 2)
    expect([p(e, a), p(e, b), p(e, c)]).toEqual([2, 1, 2])
  })

  it('Newgate −4 se o oponente tem 4 cartas aqui; Mihawk +4 sozinho; Ryokugyu +5 com local vazio', () => {
    const e = cena()
    const n = noCampo(e, 0, 'newgate', 0)
    for (let i = 0; i < 4; i++) noCampo(e, 1, 'alvida', 0)
    expect(p(e, n)).toBe(10)
    const m = noCampo(e, 0, 'mihawk', 1)
    expect(p(e, m)).toBe(12)
    const r = noCampo(e, 0, 'ryokugyu', 1)
    expect([p(e, m), p(e, r)]).toEqual([8, 10]) // local 2 vazio
    noCampo(e, 0, 'alvida', 2)
    expect(p(e, r)).toBe(5)
  })

  it('Foxy +2 às suas sem habilidade; Crocus +1 a todas as suas', () => {
    const e = cena()
    noCampo(e, 0, 'foxy', 0)
    const a = noCampo(e, 0, 'alvida', 1)
    const z = noCampo(e, 0, 'zoro', 1)
    expect([p(e, a), p(e, z)]).toEqual([5, 6])
    const c = noCampo(e, 0, 'crocus', 2)
    expect([p(e, a), p(e, z), p(e, c)]).toEqual([6, 7, 3])
  })

  it('Rayleigh: suas cartas no local não perdem Poder, nem por local', () => {
    const e = cena(['punk-hazard', 'ruinas', 'ruinas'])
    noCampo(e, 0, 'rayleigh', 0)
    const a = noCampo(e, 0, 'oars', 0)
    noCampo(e, 1, 'caesar', 0)
    expect(p(e, a)).toBe(13)
  })

  it('Jozu não perde Poder e não pode ser destruído', () => {
    let e = cena()
    const j = noCampo(e, 1, 'jozu', 0)
    ;[e] = joga(e, 0, 'usopp', 0)
    expect(p(e, j)).toBe(6)
    ;[e] = joga(e, 0, 'akainu', 0)
    expect(de(e, j).zona).toBe('campo')
  })

  it('Bartolomeo: suas cartas no local não podem ser destruídas', () => {
    const e = cena()
    noCampo(e, 1, 'bartolomeo', 0)
    const a = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'zoro', 0)
    expect(de(s, a).zona).toBe('campo')
  })
})

describe('Constantes de regra', () => {
  it('Vivi: suas cartas na mão custam 1 a menos; pode ser jogada em Alabasta depois do 4º turno', () => {
    let e = cena(['alabasta', 'ruinas', 'ruinas'])
    const m = naMao(e, 0, 'oars')
    noCampo(e, 0, 'vivi', 1)
    expect(custo(e, m)).toBe(4)
    e = ateTurno(e, 5)
    energia(e)
    const outra = naMao(e, 0, 'alvida')
    const vivi = naMao(e, 0, 'vivi')
    expect(() => aplicar(e, { tipo: 'jogar', jogador: 0, uid: outra, local: 0 })).toThrow('Alabasta')
    expect(() => aplicar(e, { tipo: 'jogar', jogador: 0, uid: vivi, local: 0 })).not.toThrow()
  })

  it('Robin: nenhuma carta entra no local (jogada, criada ou movida), dos dois lados', () => {
    const e = cena()
    noCampo(e, 0, 'robin', 0)
    const u = naMao(e, 1, 'alvida')
    expect(() => aplicar(e, { tipo: 'jogar', jogador: 1, uid: u, local: 0 })).toThrow('Robin')
    const [s] = joga(e, 1, 'kaido', 1) // Pirata Bestial nos outros locais: 0 (Robin) e 2
    const piratas = Object.values(s.cartas).filter((c) => c.cartaId === 'pirata-bestial')
    expect(piratas.map((c) => c.local)).toEqual([2])
  })

  it('Teach: Ao Revelar e Constantes não funcionam no local dele', () => {
    const e = cena()
    noCampo(e, 1, 'teach', 0)
    const a = noCampo(e, 1, 'oars', 0)
    noCampo(e, 0, 'caesar', 0)
    expect(p(e, a)).toBe(13)
    const [s] = joga(e, 0, 'akainu', 0)
    expect(de(s, a).zona).toBe('campo')
  })

  it('Law: cada carta revelada faz o Ao Revelar e depois se move; o Law fica', () => {
    const e = cena()
    const law = noCampo(e, 1, 'law', 0)
    const [s, c] = joga(e, 0, 'alvida', 0)
    expect(de(s, c).local).not.toBe(0)
    expect(de(s, law).local).toBe(0)
  })

  it('Baby 5 destrói uma carta aleatória do local no fim do turno, menos ela', () => {
    const e = cena()
    const b = noCampo(e, 0, 'baby-5', 0)
    const a = noCampo(e, 1, 'alvida', 0)
    const s = turno(e)
    expect(de(s, a).zona).toBe('descarte')
    expect(de(s, b).zona).toBe('campo')
  })

  it('Vegapunk: o jogador escolhe o alvo dos sorteios das cartas dele', () => {
    let e = cena()
    noCampo(e, 0, 'vegapunk', 1)
    const a = noCampo(e, 1, 'oars', 0)
    const b = noCampo(e, 1, 'alvida', 0)
    const akainu = naMao(e, 0, 'akainu')
    e = turno(e, [[akainu, 0]])
    expect(e.aguardando).toMatchObject({ jogador: 0, tipo: 'alvos', opcoes: [a, b] })
    e = aplicar(e, { tipo: 'escolher', jogador: 0, uids: [b] })
    expect([de(e, a).zona, de(e, b).zona]).toEqual(['campo', 'descarte'])
  })
})

describe('Condicionais', () => {
  it('Brook volta em local aleatório com o dobro do Poder, sem limite', () => {
    let e = cena()
    const b = noCampo(e, 1, 'brook', 0)
    ;[e] = joga(e, 0, 'akainu', 0)
    expect(de(e, b).zona).toBe('campo')
    expect(p(e, b)).toBe(6)
  })

  it('Smoker: suas cartas jogadas no local ficam ocultas, sem Poder, e revelam no fim com Ao Revelar', () => {
    let e = cena()
    noCampo(e, 0, 'smoker', 0)
    const sanji = naMao(e, 0, 'sanji')
    const outra = noCampo(e, 0, 'alvida', 1)
    e = turno(e, [[sanji, 0]])
    expect(de(e, sanji).oculta).toBe(true)
    expect(totais(e)[0]![0]).toBe(4) // só o Smoker
    expect(p(e, outra)).toBe(3)
    e = ateTurno(e, 6)
    e = turno(e)
    expect(e.resultado).not.toBeNull()
    expect(de(e, sanji).revelada).toBe(true)
    expect(p(e, outra)).toBe(4)
  })

  it('Garp: +1 cada vez que o oponente joga uma carta', () => {
    const e = cena()
    const g = noCampo(e, 0, 'garp', 0)
    const a = naMao(e, 1, 'alvida')
    const b = naMao(e, 1, 'alvida')
    const s = turno(e, [], [[a, 1], [b, 2]])
    expect(p(s, g)).toBe(4)
  })

  it('Koby pode ser movido no planejamento, para local com espaço', () => {
    let e = cena()
    const k = noCampo(e, 0, 'koby', 0)
    e = aplicar(e, { tipo: 'mover', jogador: 0, uid: k, local: 2 })
    expect(de(e, k).local).toBe(0) // só move na revelação
    e = aplicar(aplicar(e, { tipo: 'confirmar', jogador: 0 }), { tipo: 'confirmar', jogador: 1 })
    expect(de(e, k).local).toBe(2)
    const x = noCampo(e, 0, 'alvida', 0)
    expect(() => aplicar(e, { tipo: 'mover', jogador: 0, uid: x, local: 1 })).toThrow('Koby')
  })

  it('Koby de saída libera o espaço para o dono, e desfazer devolve', () => {
    const e = cena()
    const k = noCampo(e, 0, 'koby', 0)
    for (let i = 0; i < 3; i++) noCampo(e, 0, 'alvida', 0)
    const [a, b] = [naMao(e, 0, 'alvida'), naMao(e, 0, 'alvida')]
    const jogar = (uid: string) => ({ tipo: 'jogar' as const, jogador: 0 as const, uid, local: 0 })
    expect(() => aplicar(e, jogar(a))).toThrow('local cheio')
    const movido = aplicar(e, { tipo: 'mover', jogador: 0, uid: k, local: 2 })
    const cheio = aplicar(movido, jogar(a))
    expect(() => aplicar(cheio, jogar(b))).toThrow('local cheio')
    expect(() => aplicar(aplicar(movido, { tipo: 'desfazer', jogador: 0 }), jogar(a))).toThrow('local cheio')
    const s = turno(cheio)
    expect([de(s, k).local, de(s, a).local]).toEqual([2, 0])
  })

  it('Koby se move antes de qualquer carta entrar, mesmo que o dono revele depois', () => {
    const e = cena()
    noCampo(e, 1, 'oars', 1) // o oponente lidera e revela primeiro
    const k = noCampo(e, 0, 'koby', 0)
    const x = naMao(e, 1, 'alvida')
    let s = aplicar(e, { tipo: 'mover', jogador: 0, uid: k, local: 2 })
    s = aplicar(s, { tipo: 'jogar', jogador: 1, uid: x, local: 1 })
    s = aplicar(s, { tipo: 'confirmar', jogador: 0 })
    expect(de(s, k).local).toBe(0) // o oponente ainda não vê
    const { quadros } = aplicarComQuadros(s, { tipo: 'confirmar', jogador: 1 })
    const moveu = quadros.find((q) => de(q, k).local === 2)!
    expect(de(moveu, x).zona).toBe('mao')
  })

  it('dois Kobys em sequência: um ocupa o espaço que o outro deixou', () => {
    const e = cena()
    const [k1, k2] = [noCampo(e, 0, 'koby', 0), noCampo(e, 0, 'koby', 1)]
    for (const l of [0, 1]) for (let i = 0; i < 3; i++) noCampo(e, 0, 'alvida', l)
    const a = naMao(e, 0, 'alvida')
    let s = aplicar(e, { tipo: 'mover', jogador: 0, uid: k2, local: 2 })
    s = aplicar(s, { tipo: 'mover', jogador: 0, uid: k1, local: 1 })
    s = turno(s, [[a, 0]])
    expect([k1, k2, a].map((u) => de(s, u).local)).toEqual([1, 2, 0])
  })

  it('Shiryu: +2 em todo turno em que o oponente não joga no local', () => {
    let e = cena()
    let s: string
    ;[e, s] = joga(e, 0, 'shiryu', 0)
    expect(p(e, s)).toBe(5)
    const a = naMao(e, 1, 'alvida')
    e = turno(e, [], [[a, 0]])
    expect(p(e, s)).toBe(5)
  })

  it('Blueno: em vez de ser destruído, vai para outro local e ganha +2', () => {
    const e = cena()
    const b = noCampo(e, 1, 'blueno', 0)
    const [s] = joga(e, 0, 'akainu', 0)
    expect(de(s, b).zona).toBe('campo')
    expect(de(s, b).local).not.toBe(0)
    expect(p(s, b)).toBe(6)
  })

  it('Cracker cria Soldado Biscoito do lado dele no fim do turno; cheio, não cria', () => {
    const e = cena()
    noCampo(e, 0, 'cracker', 0)
    let s = turno(e)
    const soldados = () => Object.values(s.cartas).filter((c) => c.cartaId === 'soldado-biscoito')
    expect(soldados()).toHaveLength(1)
    s = turno(turno(turno(s)))
    expect(soldados()).toHaveLength(3)
  })

  it('Carrot: +2 a cada carta que chega ao local dela', () => {
    const e = cena()
    const c = noCampo(e, 1, 'carrot', 1)
    noCampo(e, 0, 'alvida', 0)
    noCampo(e, 0, 'alvida', 0)
    const [s] = joga(e, 0, 'sunny', 0) // move 3 cartas para locais aleatórios
    const chegaram = Object.values(s.cartas).filter((x) => x.dono === 0 && x.local === 1).length
    expect(p(s, c)).toBe(2 + 2 * chegaram)
  })

  it('Mansherry: sua carta destruída volta ao mesmo local com +2', () => {
    const e = cena()
    noCampo(e, 1, 'mansherry', 1)
    const a = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'akainu', 0)
    expect(de(s, a)).toMatchObject({ zona: 'campo', local: 0 })
    expect(p(s, a)).toBe(15)
  })

  it('Mansherry: a carta volta com os bônus e reduções que tinha (F6)', () => {
    let e = cena()
    noCampo(e, 1, 'mansherry', 1)
    const a = noCampo(e, 1, 'oars', 0)
    ;[e] = joga(e, 0, 'usopp', 0)
    ;[e] = joga(e, 0, 'akainu', 0)
    expect(p(e, a)).toBe(13 - 3 + 2)
  })

  it('Ivankov: destruído, suas outras cartas ganham +2', () => {
    const e = cena()
    noCampo(e, 1, 'ivankov', 0)
    const a = noCampo(e, 1, 'alvida', 2)
    const [s] = joga(e, 0, 'akainu', 0)
    expect(p(s, a)).toBe(5)
  })

  it('Cavendish: +4 a partir do 5º turno', () => {
    let e = cena()
    const c = noCampo(e, 0, 'cavendish', 0)
    e = ateTurno(e, 4)
    expect(p(e, c)).toBe(3)
    e = ateTurno(e, 5)
    expect(p(e, c)).toBe(7)
    e = ateTurno(e, 6)
    expect(p(e, c)).toBe(7)
  })

  it('Magellan: −1 nas outras cartas do local no fim do turno e destrói as com 0 ou menos', () => {
    const e = cena()
    noCampo(e, 0, 'magellan', 0)
    const a = noCampo(e, 1, 'oars', 0)
    const b = noCampo(e, 1, 'mini-buggy', 0)
    const s = turno(e)
    expect(p(s, a)).toBe(12)
    expect(de(s, b).zona).toBe('descarte')
  })

  it('One Piece com o Roger no mesmo local: +10 nos outros locais', () => {
    const e = cena()
    noCampo(e, 0, 'roger', 0)
    noCampo(e, 0, 'one-piece', 0)
    expect(totais(e).map((t) => t[0])).toEqual([10, 10, 10])
  })
})
