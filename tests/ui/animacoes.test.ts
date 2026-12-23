import { describe, expect, it } from 'vitest'
import { aplicar, aplicarComQuadros, criarPartida, motivoInvalido } from '../../src/motor'
import type { Estado, Lado } from '../../src/motor'
import { novaCarta } from '../../src/motor/nucleo'
import { sortearDeck } from '../../src/dados/decks'
import { ANIMACAO, animar, montarPassos, sonsDoPasso } from '../../src/ui/animacoes'
import { cena } from '../motor/cena'
import { naMao } from '../motor/util'

/** Joga as cartas do lado 0 e resolve o turno, com os quadros da revelação. */
function turno(e: Estado, jogadas: [string, number][]): { antes: Estado; quadros: Estado[] } {
  for (const [uid, local] of jogadas) e = aplicar(e, { tipo: 'jogar', jogador: 0, uid, local })
  const antes = aplicar(e, { tipo: 'confirmar', jogador: 0 })
  return { antes, quadros: aplicarComQuadros(antes, { tipo: 'confirmar', jogador: 1 }).quadros }
}

/** Põe uma carta revelada direto no campo. */
function noCampo(e: Estado, cartaId: string, dono: Lado, local: number): string {
  const c = novaCarta(e, cartaId, dono, 'campo')
  Object.assign(c, { local, revelada: true, ordem: e.proximaOrdem++ })
  return c.uid
}

describe('tabela', () => {
  it('todo evento visível tem efeito; compra não aparece nem faz som', () => {
    for (const [t, a] of Object.entries(ANIMACAO)) {
      if (t === 'comprou') expect(a).toEqual({ efeito: null, ms: 0, som: null })
      else expect(a.efeito, t).toBeTruthy()
    }
  })

  it('o som do Poder depende do sinal e não se repete no passo', () => {
    const sons = sonsDoPasso([
      { t: 'poder', uid: 'a', valor: 2 }, { t: 'poder', uid: 'b', valor: 1 }, { t: 'poder', uid: 'c', valor: -1 },
    ]).map((s) => s.som)
    expect(sons).toEqual(['sobe', 'desce'])
  })
})

describe('roteiro da revelação', () => {
  it('primeiro a carta vira, depois a destruída sai da vaga onde estava', () => {
    const e = cena()
    noCampo(e, 'jozu', 1, 0)
    const alvo = noCampo(e, 'koby', 1, 0)
    const boa = naMao(e, 0, 'boa-hancock')
    const { antes, quadros } = turno(e, [[boa, 0]])
    const passos = montarPassos(antes, quadros)
    expect(passos[0]!.intro).toBe(true)
    expect(passos[0]!.anim.cartas[boa]).toBe('pousa')

    const k = passos.findIndex((p) => p.novos.some((ev) => ev.t === 'revelou'))
    expect(passos[k]!.novos).toEqual([{ t: 'revelou', uid: boa }])
    expect(passos[k]!.anim.cartas[boa]).toBe('vira')
    expect(passos[k]!.estado.cartas[alvo]!.zona).toBe('campo')
    expect(passos[k + 1]!.anim.saidas).toEqual([{ uid: alvo, local: 0, dono: 1, vaga: 1, linhas: 2, efeito: 'destroi' }])
  })

  it('descarte só diz de quem é, nunca qual carta', () => {
    const antes = cena()
    const uid = antes.jogadores[1].deck[0]!
    const depois = structuredClone(antes)
    depois.cartas[uid]!.zona = 'descarte'
    const a = animar(antes, depois, [{ t: 'descartou', uid }])
    expect(a.descartes).toEqual([1])
    expect(JSON.stringify({ ...a, antes: null })).not.toContain(uid)
  })

  it('local removido afunda inteiro, sem repetir a saída das cartas dele', () => {
    const e = cena()
    noCampo(e, 'koby', 1, 1)
    noCampo(e, 'koby', 1, 2)
    const { antes, quadros } = turno(e, [[naMao(e, 0, 'big-mom'), 0]])
    const p = montarPassos(antes, quadros).find((x) => x.novos.some((ev) => ev.t === 'localRemovido'))!
    expect(Object.values(p.anim.locais)).toEqual(['afunda'])
    expect(p.anim.saidas).toEqual([])
  })

  it('partidas inteiras: nenhum evento se perde, os passos cabem no ritmo e o motor não é alterado', () => {
    for (let seed = 1; seed <= 25; seed++) {
      let e = criarPartida({ seed, decks: [sortearDeck(seed), sortearDeck(seed + 100)] })
      while (!e.resultado) {
        let quadros: Estado[]
        let antes = e
        if (e.aguardando) {
          const { jogador, opcoes, min } = e.aguardando
          quadros = aplicarComQuadros(e, { tipo: 'escolher', jogador, uids: opcoes.slice(0, min) }).quadros
        } else {
          for (const jogador of [0, 1] as Lado[]) {
            for (const uid of [...e.jogadores[jogador].mao]) {
              const a = [0, 1, 2].map((local) => ({ tipo: 'jogar' as const, jogador, uid, local })).find((x) => !motivoInvalido(e, x))
              if (a) e = aplicar(e, a)
            }
          }
          antes = aplicar(e, { tipo: 'confirmar', jogador: 0 })
          quadros = aplicarComQuadros(antes, { tipo: 'confirmar', jogador: 1 }).quadros
        }
        const final = quadros.at(-1)!
        const copia = JSON.stringify(final)
        const passos = montarPassos(antes, quadros)
        expect(passos.flatMap((p) => p.novos)).toEqual(final.log.slice(antes.log.length))
        expect(passos.at(-1)!.estado).toBe(final)
        expect(JSON.stringify(final)).toBe(copia)
        for (const p of passos) {
          expect(p.ms).toBeGreaterThanOrEqual(750)
          expect(p.ms).toBeLessThanOrEqual(1500)
        }
        e = final
      }
    }
  })
})
