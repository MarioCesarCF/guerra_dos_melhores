import { describe, expect, it } from 'vitest'
import { animar } from '../../src/ui/animacoes'
import { novaCarta } from '../../src/motor/nucleo'
import { cena } from '../motor/cena'
import cartas from '../../src/dados/cartas.json'
import { ASSINATURA, EFEITOS, particulas } from '../../src/ui/assinaturas'

describe('assinaturas', () => {
  it('toda carta, token e local tem a sua, e não sobra nenhuma', () => {
    expect(Object.keys(ASSINATURA).sort()).toEqual(cartas.map((c) => c.id).sort())
  })

  it('não há duas iguais', () => {
    const vistas = Object.values(ASSINATURA).map((a) => `${a.efeito} ${a.cores.join(' ')}`)
    expect(new Set(vistas).size).toBe(vistas.length)
  })

  it('todo efeito é usado por alguém', () => {
    const usados = new Set(Object.values(ASSINATURA).map((a) => a.efeito))
    expect([...usados].sort()).toEqual(Object.keys(EFEITOS).sort())
  })

  it('a carta solta o efeito ao ser revelada; a escondida pelo Smoker não se entrega', () => {
    const antes = cena()
    const c = novaCarta(antes, 'ace', 0, 'campo')
    Object.assign(c, { local: 0, revelada: false, ordem: antes.proximaOrdem++ })
    const depois = structuredClone(antes)
    depois.cartas[c.uid]!.revelada = true
    const evs = [{ t: 'revelou' as const, uid: c.uid }]
    expect(animar(antes, depois, evs).assinaturas).toEqual([{ uid: c.uid, cartaId: 'ace' }])
    depois.cartas[c.uid]!.oculta = true
    expect(animar(antes, depois, evs).assinaturas).toEqual([])
  })

  it('cabe no tempo, é leve e só mexe em transform e opacity', () => {
    for (const [id, a] of Object.entries(ASSINATURA)) {
      const lista = particulas(a, 60, 80, 850)
      expect(lista.length, id).toBeGreaterThan(0)
      expect(lista.length, id).toBeLessThanOrEqual(30)
      for (const p of lista) {
        expect(p.atraso + p.ms, id).toBeLessThanOrEqual(850.001)
        for (const k of p.k) expect(Object.keys(k).filter((c) => !['transform', 'opacity', 'offset', 'easing'].includes(c)), id).toEqual([])
      }
    }
  })
})
