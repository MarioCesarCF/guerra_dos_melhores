import { describe, expect, it } from 'vitest'
import { motivoInvalido } from '../../src/motor'
import type { Lado } from '../../src/motor'
import { sortearDeck } from '../../src/dados/decks'
import { ErroDeReplay, esquecer, refazer } from '../../src/online/replay'
import { confirmar, depoisDaRevelacao, escolher, planejar, retomarLocal, ver } from '../../src/online/sessao'
import type { Local } from '../../src/online/sessao'
import { acaoDeTexto, acaoParaTexto, deckDeTexto } from '../../src/online/tipos'
import type { Sala } from '../../src/online/tipos'
import { agir, enviar, gravar, salaPronta, TURNO_VAZIO, VERSAO } from './banco'

const deckCom = (seed: number, ...ids: string[]) => [...ids, ...sortearDeck(seed).filter((c) => !ids.includes(c))].slice(0, 12)

/** Refaz do zero, como um celular que acabou de abrir o app. */
function doZero(s: Sala) {
  esquecer()
  return refazer(s.partidas![1]!)
}

/** Dois celulares jogando ao acaso; a cada ação, um deles (sorteado) age primeiro. */
function jogarInteira(seed: number, aCadaPasso?: (s: Sala) => void) {
  let r = seed
  const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648)
  let sala = salaPronta(seed, [deckCom(seed, 'sabo', 'vegapunk'), deckCom(seed + 100, 'vegapunk', 'sabo')])
  const locais: [Local, Local] = [retomarLocal(sala, null, VERSAO), retomarLocal(sala, null, VERSAO)]
  let escolhas = 0
  for (let i = 0; i < 2000; i++) {
    const eu: Lado = sorte() < 0.5 ? 0 : 1
    let v = ver(sala, eu, locais[eu], VERSAO)
    if (v.fase === 'revelando') locais[eu] = depoisDaRevelacao(v, locais[eu])
    else if (v.fase === 'escolhendo') {
      escolhas++
      const { opcoes, min, max } = v.estado.aguardando!
      sala = enviar(sala, eu, escolher(v, opcoes.slice(0, min + Math.floor(sorte() * (max - min + 1)))))
      aCadaPasso?.(sala)
    } else if (v.fase === 'planejando') {
      for (const uid of v.estado.jogadores[eu].mao) {
        const a = { tipo: 'jogar' as const, jogador: eu, uid, local: Math.floor(sorte() * 3) }
        if (motivoInvalido(v.estado, a)) continue
        locais[eu] = planejar(v, locais[eu], a)
        v = ver(sala, eu, locais[eu], VERSAO)
        if (v.fase !== 'planejando') throw new Error('saiu do planejamento')
      }
      sala = enviar(sala, eu, confirmar(v))
      aCadaPasso?.(sala)
    } else if (v.fase === 'fim') {
      const outro = ver(sala, eu === 0 ? 1 : 0, locais[eu === 0 ? 1 : 0], VERSAO)
      if (outro.fase === 'fim') return { sala, estados: [v.estado, outro.estado], escolhas }
    } else if (v.fase !== 'aguardando') throw new Error(`fase inesperada: ${v.fase}`)
  }
  throw new Error(`seed ${seed}: a partida não terminou`)
}

describe('refazer', () => {
  it('os dois celulares chegam ao mesmo fim, com qualquer um agindo primeiro', () => {
    let escolhas = 0
    for (let seed = 1; seed <= 30; seed++) {
      const { sala, estados, escolhas: n } = jogarInteira(seed)
      expect(doZero(sala).estado, `seed ${seed}`).toEqual(estados[0])
      expect(estados[0], `seed ${seed}`).toEqual(estados[1])
      expect(estados[0]!.resultado, `seed ${seed}`).not.toBeNull()
      escolhas += n
    }
    expect(escolhas, 'as partidas precisam passar por escolhas').toBeGreaterThan(0)
  })

  it('a ordem de chegada das ações não muda nada', () => {
    const { sala } = jogarInteira(5)
    let invertida = salaPronta(5)
    invertida = gravar(invertida, 'partidas/1/decks', sala.partidas?.[1]?.decks)
    const acoes = sala.partidas![1]!.acoes!
    const { passo } = refazer(sala.partidas![1]!)
    for (let p = passo - 1; p >= 1; p--) for (const l of [1, 0] as const) {
      const texto = acoes[p]?.[l]
      if (texto) invertida = gravar(invertida, `partidas/1/acoes/${p}/${l}`, texto)
    }
    expect(doZero(invertida)).toEqual(doZero(sala))
  })

  it('dá para retomar depois de cada ação, sem repetir revelações', () => {
    jogarInteira(9, (s) => {
      for (const eu of [0, 1] as const) {
        expect(['planejando', 'aguardando', 'escolhendo', 'fim']).toContain(ver(s, eu, retomarLocal(s, null, VERSAO), VERSAO).fase)
      }
    })
  })

  it('turno sem jogadas avança; ação de um lado só espera o outro', () => {
    let s = agir(salaPronta(), 1, 1, TURNO_VAZIO)
    expect(refazer(s.partidas![1]!)).toMatchObject({ passo: 1, faltam: [0], estado: { turno: 1 } })
    s = agir(s, 1, 0, TURNO_VAZIO)
    const r = refazer(s.partidas![1]!)
    expect(r).toMatchObject({ passo: 2, faltam: [0, 1], estado: { turno: 2 } })
    expect(r.quadros.at(-1)).toEqual(r.estado)
  })

  it('a memória não confunde partidas nem ações diferentes', () => {
    const [a, b] = [jogarInteira(3).sala, jogarInteira(4).sala]
    const outra = gravar(a, 'partidas/1/acoes/1/0', acaoParaTexto(TURNO_VAZIO))
    const seguro = (s: Sala, f: (s: Sala) => unknown) => {
      try {
        return f(s)
      } catch (err) {
        return String(err)
      }
    }
    for (const s of [a, b, a, outra, a]) {
      const lembrado = seguro(s, (x) => refazer(x.partidas![1]!))
      expect(lembrado).toEqual(seguro(s, doZero))
      refazer(b.partidas![1]!)
    }
  })

  it('jogada impossível, escolha fora de hora e texto quebrado viram ErroDeReplay', () => {
    const base = agir(salaPronta(), 1, 1, TURNO_VAZIO)
    const casos = [
      agir(base, 1, 0, { t: 'turno', jogadas: [{ tipo: 'jogar', uid: 'nao-existe', local: 0 }] }),
      agir(base, 1, 0, { t: 'escolha', uids: [] }),
      gravar(base, 'partidas/1/acoes/1/0', '{lixo'),
      gravar(base, 'partidas/1/decks/0', '["luffy"]'),
    ]
    for (const s of casos) expect(() => refazer(s.partidas![1]!)).toThrow(ErroDeReplay)
  })
})

describe('textos gravados no banco', () => {
  it('ação vai e volta igual, inclusive vazia', () => {
    for (const a of [TURNO_VAZIO, { t: 'escolha' as const, uids: ['c1', 'c2'] }]) expect(acaoDeTexto(acaoParaTexto(a))).toEqual(a)
  })
  it('recusa forma errada', () => {
    for (const t of ['null', '{}', '{"t":"turno"}', '{"t":"turno","jogadas":[{"tipo":"desistir"}]}', '{"t":"escolha","uids":[1]}']) {
      expect(() => acaoDeTexto(t), t).toThrow()
    }
    expect(() => deckDeTexto('{}')).toThrow()
  })
})
