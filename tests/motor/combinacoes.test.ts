// Respostas do bloco E do docs/duvidas.md.
import { describe, expect, it } from 'vitest'
import { custo, totais } from '../../src/motor'
import { cena, de, joga, p } from './cena'
import { ateTurno, naMao, noCampo, turno } from './util'

describe('combinações (bloco E)', () => {
  it('E1. Brook com Mansherry: +2 e depois dobra; Blueno não dispara a Mansherry', () => {
    const e = cena()
    noCampo(e, 1, 'mansherry', 2)
    const b = noCampo(e, 1, 'brook', 0)
    const [s] = joga(e, 0, 'akainu', 0)
    expect(p(s, b)).toBe((3 + 2) * 2)
    const e2 = cena()
    noCampo(e2, 1, 'mansherry', 2)
    const bl = noCampo(e2, 1, 'blueno', 0)
    const [s2] = joga(e2, 0, 'akainu', 0)
    expect(p(s2, bl)).toBe(6)
  })

  it('E2. Depois da Big Mom, "à direita" é o vizinho que sobrou', () => {
    const e = cena()
    e.locais[1]!.removido = true
    noCampo(e, 0, 'jinbe', 0)
    noCampo(e, 0, 'kid', 0)
    const a = noCampo(e, 0, 'alvida', 2)
    expect(p(e, a)).toBe(5)
    expect(totais(e)[2]).toEqual([5 + 3, 0])
  })

  it('E3. Poder definido e bônus depois somam; Constantes continuam valendo', () => {
    let e = cena()
    const a = noCampo(e, 1, 'oars', 0)
    ;[e] = joga(e, 0, 'pudding', 0)
    ;[e] = joga(e, 1, 'jaguar-d-saul', 0)
    expect(p(e, a)).toBe(2)
    const e2 = cena(['calm-belt', 'ruinas', 'ruinas'])
    noCampo(e2, 0, 'crocus', 1)
    const [s, o] = joga(e2, 0, 'oars', 0)
    expect(p(s, o)).toBe(1 + 1) // Calm Belt define 1, o Crocus (Constante) soma por cima
  })

  it('E4. Loguetown: Bon Clay descarta 1 e a cópia age 2 vezes; Roger põe 2 One Piece; Big Mom remove 2', () => {
    const e = cena(['loguetown', 'ruinas', 'ruinas'])
    e.jogadores[1].mao = []
    const sanji = naMao(e, 1, 'sanji')
    const outra = naMao(e, 1, 'alvida')
    const minha = noCampo(e, 0, 'alvida', 1)
    const [s] = joga(e, 0, 'bon-clay', 0)
    expect([de(s, sanji).zona, de(s, outra).zona].filter((z) => z === 'descarte')).toHaveLength(1)
    if (de(s, sanji).zona === 'descarte') expect(p(s, minha)).toBe(5)

    const [s2] = joga(cena(['loguetown', 'ruinas', 'ruinas']), 0, 'roger', 0)
    expect(Object.values(s2.cartas).filter((c) => c.cartaId === 'one-piece')).toHaveLength(2)

    const [s3] = joga(cena(['loguetown', 'ruinas', 'ruinas']), 0, 'big-mom', 0)
    expect(s3.locais.filter((l) => l.removido)).toHaveLength(2)
  })

  it('E5. Teach na Arlong Park não anula nada; fora dela anula o Law', () => {
    const e = cena(['arlong-park', 'ruinas', 'ruinas'])
    const t = noCampo(e, 1, 'teach', 0)
    const a = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'akainu', 0)
    expect([de(s, t).zona, de(s, a).zona]).toContain('descarte') // o Akainu funcionou

    const e2 = cena()
    noCampo(e2, 1, 'teach', 0)
    noCampo(e2, 1, 'law', 0)
    const [s2, c] = joga(e2, 0, 'alvida', 1)
    expect(de(s2, c).local).toBe(1) // o Law está anulado pelo Teach
  })

  it('E6. Magellan destrói cartas com Poder 0 criadas no mesmo turno', () => {
    const e = cena()
    noCampo(e, 1, 'magellan', 0)
    const [s] = joga(e, 0, 'crocodile', 0)
    const areias = Object.values(s.cartas).filter((c) => c.cartaId === 'areia')
    expect(areias.length).toBeGreaterThan(0)
    expect(areias.every((c) => c.zona === 'descarte')).toBe(true)
  })

  it('E7. Fujitora: Alvida vira 3 de custo e 0 de Poder', () => {
    const e = cena()
    const a = noCampo(e, 1, 'alvida', 0)
    const [s] = joga(e, 0, 'fujitora', 0)
    expect([custo(s, a), p(s, a)]).toEqual([3, 0])
  })

  it('E9. Cartas do Smoker não sofrem Ao Revelar já feitos, mas sofrem Constantes no fim', () => {
    let e = cena()
    noCampo(e, 0, 'smoker', 0)
    noCampo(e, 1, 'caesar', 0)
    const oars = naMao(e, 0, 'oars')
    e = turno(e, [[oars, 0]])
    ;[e] = joga(e, 1, 'zoro', 0)
    expect(de(e, oars).zona).toBe('campo')
    e = turno(ateTurno(e, 6))
    expect(p(e, oars)).toBe(12)
  })

  it('E11. Nami: a carta volta à mão com bônus e reduções, e +1 de custo', () => {
    let e = cena()
    const a = noCampo(e, 1, 'oars', 0)
    ;[e] = joga(e, 0, 'usopp', 0)
    ;[e] = joga(e, 0, 'nami', 0)
    expect(de(e, a).zona).toBe('mao')
    expect([p(e, a), custo(e, a)]).toEqual([10, 6])
  })
})
