import { describe, expect, it } from 'vitest'
import type { Estado, Evento, Lado } from '../../src/motor'
import { ANIMACAO, montarPassos } from '../../src/ui/animacoes'
import { GOLPE, GOLPE_MS, trajeto } from '../../src/ui/golpes'
import { aplicar, aplicarComQuadros } from '../../src/motor'
import { cena } from '../motor/cena'
import { naMao, noCampo } from '../motor/util'

type Mirou = Extract<Evento, { t: 'mirou' }>

/** O lado 0 joga a carta no local 0; devolve o estado final, os golpes e o roteiro. */
function jogar(e: Estado, cartaId: string) {
  const uid = naMao(e, 0, cartaId)
  const inicio = e.log.length
  e = aplicar(e, { tipo: 'jogar', jogador: 0, uid, local: 0 })
  const antes = aplicar(e, { tipo: 'confirmar', jogador: 0 })
  const { estado, quadros } = aplicarComQuadros(antes, { tipo: 'confirmar', jogador: 1 })
  const golpes = estado.log.slice(inicio).filter((ev): ev is Mirou => ev.t === 'mirou')
  return { uid, estado, golpes, passos: montarPassos(antes, quadros) }
}

/** carta → de quem são os alvos e quantos ela pega */
const ESPERADO: Record<string, [Lado, number]> = {
  zoro: [1, 1], 'boa-hancock': [1, 1], akainu: [1, 1], usopp: [1, 1], shu: [1, 2], pudding: [1, 1], nami: [1, 1], doflamingo: [1, 1],
  franky: [0, 1], oden: [0, 2], 'baby-5': [1, 1],
}

describe('golpes', () => {
  it('são as 11 cartas que miram na mesa', () => {
    expect(Object.keys(GOLPE).sort()).toEqual(Object.keys(ESPERADO).sort())
  })

  it.each(Object.entries(ESPERADO))('%s mira nos alvos certos, numa cena antes do efeito', (cartaId, [lado, n]) => {
    const e = cena()
    // custo 3 ou menos para a Hancock e Poder 5 ou mais para o Zoro
    const alvos = [0, 1].map(() => noCampo(e, lado, cartaId === 'zoro' ? 'oars' : 'koby', 0))
    const { uid, golpes, passos } = jogar(e, cartaId)
    expect(golpes[0]).toMatchObject({ de: uid, carta: cartaId })
    expect(golpes[0]!.alvos).toHaveLength(n)
    for (const a of golpes[0]!.alvos) expect(alvos).toContain(a)

    const k = passos.findIndex((p) => p.anim.golpes.length > 0)
    const passo = passos[k]!
    expect(passo.novos.every((ev) => ev.t === 'mirou')).toBe(true)
    expect(passo.ms).toBe(GOLPE_MS)
    // quem bate e quem apanha ainda estão na mesa, e o efeito vem depois
    for (const c of [uid, ...golpes[0]!.alvos]) expect(passo.estado.cartas[c]!.zona).toBe('campo')
    expect(passos.length).toBeGreaterThan(k + 1)
  })

  it('sem alvo não há golpe', () => {
    expect(jogar(cena(), 'akainu').golpes).toEqual([])
  })

  it('o Bon Clay não entrega o que mirou na mão', () => {
    const e = cena()
    naMao(e, 1, 'oars')
    expect(jogar(e, 'bon-clay').golpes.filter((g) => g.carta === 'bon-clay')).toEqual([])
  })

  it('o que voa cabe no passo e sai de uma carta para a outra', () => {
    for (const [id, g] of Object.entries(GOLPE)) {
      for (const p of trajeto(g, { x: 30, y: 400 }, { x: 90, y: 40 }, 60)) {
        expect(p.atraso + p.ms, id).toBeLessThanOrEqual(ANIMACAO.mirou.ms)
        if (g.forma !== 'fio') expect(p.k.at(-1)!.transform, id).toContain('translate(60.0px, -360.0px)')
      }
    }
  })
})
