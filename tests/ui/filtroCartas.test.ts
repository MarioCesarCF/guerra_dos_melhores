import { describe, expect, it } from 'vitest'
import { agrupar, filtrar, SEM_FILTRO } from '../../src/ui/filtroCartas'

const ids = (f: Partial<typeof SEM_FILTRO>) => filtrar({ ...SEM_FILTRO, ...f }).map((c) => c.id)

describe('catálogo', () => {
  it('sem filtro traz as 107, em três grupos', () => {
    expect(ids({})).toHaveLength(107)
    expect(agrupar(filtrar(SEM_FILTRO)).map((g) => [g.tipo, g.cartas.length])).toEqual([['personagem', 74], ['token', 12], ['local', 21]])
  })

  it('a busca ignora acento, maiúscula, hífen e espaço sobrando', () => {
    expect(ids({ texto: ' CAPITAO ' }).sort()).toEqual(['shu', 'smoker'])
    expect(ids({ texto: 'homens peixe' })).toEqual(['ilha-dos-homens-peixe'])
    expect(ids({ texto: 'ruinas' })).toEqual(['ruinas'])
  })

  it('os filtros se somam, e o custo 0 é um filtro de verdade', () => {
    expect(ids({ tipo: 'personagem', custo: 0 })).toEqual(['alvida'])
    expect(ids({ tipo: 'personagem', categoria: 'sem_habilidade' }).sort()).toEqual(['alvida', 'oars'])
  })

  it('local some com filtro de custo ou habilidade', () => {
    expect(filtrar({ ...SEM_FILTRO, custo: 1 }).some((c) => c.tipo === 'local')).toBe(false)
    expect(ids({ tipo: 'local', categoria: 'constante' })).toEqual([])
  })

  it('busca sem resultado não traz grupo nenhum', () => {
    expect(agrupar(filtrar({ ...SEM_FILTRO, texto: 'xyz' }))).toEqual([])
  })

  it('em cada grupo, ordena por custo e depois por nome', () => {
    const p = agrupar(filtrar(SEM_FILTRO))[0]!.cartas
    expect(p[0]!.id).toBe('alvida')
    expect(p.at(-1)!.id).toBe('roger')
  })
})
