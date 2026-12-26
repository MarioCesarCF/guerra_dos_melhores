import { describe, expect, it } from 'vitest'
import { aplicar, aplicarComQuadros, criarPartida, custo, motivoInvalido } from '../../src/motor'
import type { Estado, Lado } from '../../src/motor'
import { novaCarta } from '../../src/motor/nucleo'
import { sortearDeck } from '../../src/dados/decks'
import { ANIMACAO, animar, antesDaAbertura, montarPassos, sonsDoPasso } from '../../src/ui/animacoes'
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
  it('a carta vira, atinge o alvo e só então a destruída aparece no centro', () => {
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
    expect(passos[k + 1]!.anim.golpes).toEqual([{ de: boa, carta: 'boa-hancock', alvos: [alvo] }])
    expect(passos[k + 1]!.anim.palco).toEqual([])
    expect(passos[k + 2]!.anim.palco).toEqual([{ uid: alvo, dono: 1, efeito: 'destroi', de: 'campo', virada: false }])
    expect(passos[k + 2]!.anim.saidas).toEqual([])
  })

  it('descarte mostra a carta e de quem é', () => {
    const antes = cena()
    const uid = antes.jogadores[1].deck[0]!
    const depois = structuredClone(antes)
    depois.cartas[uid]!.zona = 'descarte'
    const a = animar(antes, depois, [{ t: 'descartou', uid }])
    expect(a.palco).toEqual([{ uid, dono: 1, efeito: 'descarta', de: 'deck', virada: false }])
  })

  it('abertura: o turno, o local virando e as invocadas uma a uma, em cenas separadas', () => {
    const e = criarPartida({ seed: 1, decks: [sortearDeck(1), sortearDeck(2)], locais: ['ilha-dos-homens-peixe', 'wano', 'zou'] })
    const antes = antesDaAbertura(e)
    expect(antes.log.every((ev) => ev.t === 'comprou')).toBe(true)
    const passos = montarPassos(antes, [e])
    expect(passos.map((p) => p.novos.map((ev) => ev.t).filter((t) => t !== 'comprou'))).toEqual([
      ['turno'], ['localRevelado'], ['criou', 'criou', 'criou', 'criou'],
    ])
    expect(passos[0]!.estado.locais[0]!.revelado).toBe(false)
    expect(passos[1]!.anim.locais).toEqual({ 0: 'vira' })
    expect(passos[1]!.anim.cartas).toEqual({})
    expect(Object.values(passos[2]!.anim.cartas)).toEqual(['cresce', 'cresce', 'cresce', 'cresce'])
    expect(Object.values(passos[2]!.anim.atrasos)).toEqual([0, 300, 600, 900])
    expect(passos[2]!.estado).toBe(e)
  })

  it('Marineford: a carta do deck aparece no centro e entra já revelada', () => {
    let e = criarPartida({ seed: 4, decks: [sortearDeck(1), sortearDeck(2)], locais: ['marineford', 'wano', 'baratie'] })
    let passos: ReturnType<typeof montarPassos> = []
    for (let t = 1; t <= 3; t++) {
      const { antes, quadros } = turno(e, [])
      passos = montarPassos(antes, quadros)
      e = quadros.at(-1)!
    }
    const palco = passos.flatMap((p) => p.anim.palco)
    expect(palco.map((p) => [p.dono, p.efeito, p.de])).toEqual([[0, 'invoca', 'deck'], [1, 'invoca', 'deck']])
    const p = passos.find((x) => x.anim.palco.length > 0)!
    const { uid } = p.anim.palco[0]!
    expect(p.anim.cartas[uid]).toBeUndefined()
    expect(p.estado.cartas[uid]).toMatchObject({ zona: 'campo', revelada: true })
  })

  /** Joga a carta do lado 0 no local 0 e devolve só o que passou pelo centro. */
  const palcoDe = (e: Estado, cartaId: string) => {
    const { antes, quadros } = turno(e, [[naMao(e, 0, cartaId), 0]])
    return montarPassos(antes, quadros).filter((p) => p.anim.palco.length > 0)
  }

  it('Nami: a carta vai do campo para a mão, com o custo novo', () => {
    const e = cena()
    const uid = noCampo(e, 'koby', 1, 0)
    const [p] = palcoDe(e, 'nami')
    expect(p!.anim.palco).toEqual([{ uid, dono: 1, efeito: 'volta', de: 'campo', virada: false }])
    expect(custo(p!.estado, uid)).toBe(custo(p!.anim.antes, uid) + 1)
  })

  it('Kizaru: primeiro o descarte, depois o Poder que ele ganha', () => {
    const e = cena()
    const { antes, quadros } = turno(e, [[naMao(e, 0, 'kizaru'), 0]])
    const passos = montarPassos(antes, quadros)
    const k = passos.findIndex((p) => p.anim.palco.length > 0)
    expect(passos[k]!.novos.map((ev) => ev.t)).toEqual(['descartou'])
    expect(passos[k]!.anim.palco[0]).toMatchObject({ efeito: 'descarta', de: 'deck', dono: 1 })
    expect(passos[k + 1]!.novos[0]!.t).toBe('poder')
  })

  it('Arlong: as cartas criadas aparecem e vão para o deck do oponente', () => {
    const [p] = palcoDe(cena(), 'arlong')
    expect(p!.anim.palco.map((x) => [x.dono, x.efeito, x.de, x.virada])).toEqual([[1, 'embaralha', null, false], [1, 'embaralha', null, false]])
  })

  it('Kuma: as cartas da mão vão para o deck viradas, sem revelar a mão', () => {
    const palco = palcoDe(cena(), 'kuma').flatMap((p) => p.anim.palco)
    expect(palco.length).toBeGreaterThan(0)
    expect(palco.every((p) => p.efeito === 'embaralha' && p.virada)).toBe(true)
  })

  it('token criado não passa pelo centro; a carta que volta depois de destruída passa', () => {
    expect(palcoDe(cena(), 'buggy')).toEqual([])
    const e = cena()
    noCampo(e, 'mansherry', 1, 1)
    const alvo = noCampo(e, 'alvida', 1, 0)
    const passos = palcoDe(e, 'boa-hancock')
    expect(passos.map((p) => p.anim.palco.map((x) => [x.uid, x.efeito]))).toEqual([[[alvo, 'destroi']], [[alvo, 'invoca']]])
  })

  it('Zou: só os locais trocam; cada carta continua na mesma posição da mesa', () => {
    const e = criarPartida({ seed: 1, decks: [sortearDeck(1), sortearDeck(2)], locais: ['zou', 'ruinas', 'baratie'] })
    const uids = [0, 1, 2].map((local) => noCampo(e, 'alvida', 0, local))
    const { antes, quadros } = turno(e, [])
    const p = montarPassos(antes, quadros).find((x) => x.novos.some((ev) => ev.t === 'trocouLocais'))!
    const posicao = (x: Estado, uid: string) => x.locais[x.cartas[uid]!.local!]!.posicao
    expect(Object.values(p.anim.locais)).toEqual(['desliza', 'desliza'])
    expect(uids.map((u) => posicao(p.estado, u))).toEqual(uids.map((u) => posicao(p.anim.antes, u)))
    expect(p.anim.cartas).toEqual({})
  })

  it('Onigashima vira Ruínas com animação', () => {
    const antes = cena()
    Object.assign(antes.locais[0]!, { cartaId: 'onigashima', revelado: true })
    const depois = structuredClone(antes)
    depois.locais[0]!.cartaId = 'ruinas'
    expect(animar(antes, depois, []).locais).toEqual({ 0: 'muda' })
  })

  it('local removido afunda inteiro, sem repetir a saída das cartas dele', () => {
    const e = cena()
    noCampo(e, 'koby', 1, 1)
    noCampo(e, 'koby', 1, 2)
    const { antes, quadros } = turno(e, [[naMao(e, 0, 'big-mom'), 0]])
    const p = montarPassos(antes, quadros).find((x) => x.novos.some((ev) => ev.t === 'localRemovido'))!
    expect(Object.values(p.anim.locais)).toEqual(['afunda'])
    expect(p.anim.saidas).toEqual([])
    expect(p.anim.palco).toEqual([])
    // um som só, o do local: as cartas afundam junto com ele
    expect(sonsDoPasso(p.novos, p.anim.palco).map((x) => x.som)).toEqual(['trovao'])
  })

  it('local removido: ele afunda primeiro e só depois as cartas que voltam aparecem', () => {
    const e = cena()
    e.locais[2]!.removido = true
    const brook = noCampo(e, 'brook', 1, 1)
    noCampo(e, 'koby', 1, 1)
    const { antes, quadros } = turno(e, [[naMao(e, 0, 'big-mom'), 0]])
    const passos = montarPassos(antes, quadros)
    const cai = passos.findIndex((x) => x.novos.some((ev) => ev.t === 'localRemovido'))
    expect(passos[cai]!.anim.palco).toEqual([])
    expect(passos[cai + 1]!.anim.palco).toMatchObject([{ uid: brook, efeito: 'invoca' }])
    expect(passos.slice(cai).flatMap((x) => x.anim.palco)).toHaveLength(1)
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
          expect(p.ms).toBeGreaterThanOrEqual(900)
          expect(p.ms).toBeLessThanOrEqual(3200)
          // tudo que é destruído ou descartado passa pelo centro, menos o que afunda com o local
          const noPalco = new Set(p.anim.palco.map((x) => x.uid))
          for (const ev of p.novos) {
            if (ev.t === 'descartou') expect(noPalco.has(ev.uid)).toBe(true)
            if (ev.t !== 'destruiu') continue
            const local = p.anim.antes.cartas[ev.uid]!.local
            expect(noPalco.has(ev.uid) || (local !== null && p.estado.locais[local]!.removido)).toBe(true)
          }
        }
        e = final
      }
    }
  })
})
