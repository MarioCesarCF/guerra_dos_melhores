import { describe, expect, it } from 'vitest'
import { aplicar, criarPartida } from '../../src/motor'
import { nomeLocal } from '../../src/motor/nucleo'
import { sortearDeck } from '../../src/dados/decks'
import { nomeLocalVisivel } from '../../src/ui/arte'
import { descrever } from '../../src/ui/eventos'
import { listaDoDeck } from '../../src/ui/ondeEstao'
import { cena, joga } from '../motor/cena'
import { naMao } from '../motor/util'

const nova = (seed = 1) => criarPartida({ seed, decks: [sortearDeck(seed), sortearDeck(seed + 100)] })

describe('locais ocultos', () => {
  it('o nome só aparece depois de revelado, inclusive na narração', () => {
    const e = nova()
    expect(nomeLocalVisivel(e, 0)).toBe(nomeLocal(e, 0))
    for (const i of [1, 2]) {
      expect(nomeLocalVisivel(e, i)).toBe(`Local ${i + 1} (oculto)`)
      const frase = descrever(e, { t: 'moveu', uid: 'c1', de: 0, para: i }, ['A', 'B'])
      expect(frase).not.toContain(nomeLocal(e, i))
    }
  })
})

describe('lista do deck', () => {
  it('traz as 12 em ordem alfabética, sem depender da ordem do deck', () => {
    const e = nova(3)
    const { iniciais, extras } = listaDoDeck(e, 0)
    expect(iniciais.map((c) => c.cartaId).sort()).toEqual(sortearDeck(3).sort())
    expect(iniciais.map((c) => c.nome)).toEqual(iniciais.map((c) => c.nome).sort((a, b) => a.localeCompare(b, 'pt-BR')))
    expect(extras).toEqual([])
    expect(iniciais.filter((c) => c.onde === 'mao')).toHaveLength(4)
    expect(iniciais.filter((c) => c.onde === 'deck')).toHaveLength(8)
    e.jogadores[0].deck.reverse()
    expect(listaDoDeck(e, 0).iniciais).toEqual(iniciais)
  })

  it('acompanha jogada pendente, cemitério, transformação e troca de dono', () => {
    let e = nova(3)
    e.jogadores[0].energia = 99
    const uid = e.jogadores[0].mao[0]!
    e = aplicar(e, { tipo: 'jogar', jogador: 0, uid, local: 0 })
    const achar = (u: string) => listaDoDeck(e, 0).iniciais.find((c) => c.uid === u)!
    expect(achar(uid).onde).toBe('campo')
    const [a, b, c] = e.jogadores[0].deck as [string, string, string]
    Object.assign(e.cartas[a]!, { zona: 'descarte', saida: 'destruida' })
    Object.assign(e.cartas[b]!, { zona: 'campo', cartaId: 'boneco' })
    Object.assign(e.cartas[c]!, { zona: 'campo', dono: 1, revelada: true })
    expect(achar(a)).toMatchObject({ onde: 'cemiterio', nota: 'destruída' })
    expect(achar(b)).toMatchObject({ onde: 'campo', nota: 'virou Boneco' })
    expect(achar(c)).toMatchObject({ onde: 'campo', nota: 'com o oponente' })
    e.cartas[c]!.revelada = false
    expect(achar(c)).toMatchObject({ onde: 'mao', nota: 'com o oponente' })
    expect(listaDoDeck(e, 1).extras.map((x) => x.uid)).toContain(c)
  })

  it('separa o que foi criado na partida', () => {
    const [e] = joga(cena(), 0, 'chopper', 0)
    expect(listaDoDeck(e, 0).extras.map((c) => c.cartaId)).toContain('rumble-ball')
    const f = cena()
    const uid = naMao(f, 1, 'luffy')
    expect(listaDoDeck(f, 0).extras.map((c) => c.uid)).not.toContain(uid)
  })
})
