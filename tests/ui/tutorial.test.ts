import { describe, expect, it } from 'vitest'
import { motivoInvalido, poder } from '../../src/motor'
import type { Acao } from '../../src/motor'
import { proximo } from '../../src/motor/rng'
import { agir, confirmar, depoisDaRevelacao, guia, jaConvidou, marcarConvite, novoTutorial, proximaFala } from '../../src/ui/tutorial-roteiro'
import type { Tutorial } from '../../src/ui/tutorial-roteiro'

const inicio = () => depoisDaRevelacao(novoTutorial())
const lerTudo = (t: Tutorial): Tutorial => (guia(t).temProxima ? lerTudo(proximaFala(t)) : t)
const jogar = (uid: string, local: number): Acao => ({ tipo: 'jogar', jogador: 0, uid, local })
/** Joga o que o guia destaca, sem confirmar. */
const seguir = (t: Tutorial) => {
  const lido = lerTudo(t)
  const g = guia(lido)
  return agir(lido, jogar(g.uid!, g.local!))
}
const turno = (t: Tutorial) => depoisDaRevelacao(confirmar(seguir(t)))
const carta = (t: Tutorial, id: string) => Object.values(t.estado.cartas).find((c) => c.cartaId === id)!
const naMao = (t: Tutorial, id: string) => t.estado.jogadores[0].mao.find((u) => t.estado.cartas[u]!.cartaId === id)!

describe('turnos guiados', () => {
  it('1: a Boa Hancock destrói a Alvida e fica com 4 no Baratie', () => {
    const t = turno(inicio())
    expect(carta(t, 'alvida').zona).toBe('descarte')
    expect(poder(t.estado, carta(t, 'boa-hancock').uid)).toBe(4)
  })

  it('2: o Luffy vai a 8 contra o Koby, e a pessoa fica vencendo', () => {
    const t = turno(turno(inicio()))
    expect(poder(t.estado, carta(t, 'koby').uid)).toBe(4)
    expect(poder(t.estado, carta(t, 'luffy').uid)).toBe(8)
    expect(t.estado.prioridade).toBe(0)
  })

  it('3: o Mihawk sai por 3 no Skypiea e fica com 12', () => {
    const t = turno(turno(turno(inicio())))
    expect(poder(t.estado, carta(t, 'mihawk').uid)).toBe(12)
    expect(t.estado.turno).toBe(4)
    expect(guia(t)).toMatchObject({ temProxima: false, confirmar: false })
    expect(guia(t).uid).toBeUndefined()
  })

  it('o balão pede a jogada e depois a confirmação; desfazer volta a pedir a jogada', () => {
    let t = seguir(inicio())
    expect(guia(t).confirmar).toBe(true)
    t = agir(t, { tipo: 'desfazer', jogador: 0 })
    expect(guia(t)).toMatchObject({ confirmar: false, local: 0 })
  })

  it('barra carta errada, local errado e confirmar sem jogar, dizendo o que fazer', () => {
    const t = inicio()
    expect(() => agir(t, jogar(naMao(t, 'luffy'), 0))).toThrow('jogue Boa Hancock em Baratie')
    expect(() => agir(t, jogar(naMao(t, 'boa-hancock'), 1))).toThrow('jogue Boa Hancock em Baratie')
    expect(() => confirmar(t)).toThrow('jogue Boa Hancock em Baratie')
  })

  it('as jogadas do oponente não aparecem antes de confirmar', () => {
    expect(seguir(inicio()).estado.jogadores[1].jogadas).toEqual([])
  })
})

describe('turnos livres', () => {
  it('200 finais sorteados chegam ao fim sem erro nem escolha pendente', () => {
    const base = turno(turno(turno(inicio())))
    for (let k = 1; k <= 200; k++) {
      let semente = k
      const sorteio = (n: number) => {
        const [v, prox] = proximo(semente)
        semente = prox
        return Math.floor(v * n)
      }
      let t = base
      while (t.fase !== 'fim') {
        for (let tentativa = 0; tentativa < 12; tentativa++) {
          const mao = t.estado.jogadores[0].mao
          const a = jogar(mao[sorteio(mao.length)]!, sorteio(3))
          if (!motivoInvalido(t.estado, a)) t = agir(t, a)
        }
        t = depoisDaRevelacao(confirmar(t))
        expect(t.estado.aguardando).toBeNull()
      }
      expect(t.estado.resultado!.motivo).toBe('normal')
    }
  })

  it('dá para confirmar sem jogar', () => {
    expect(confirmar(turno(turno(turno(inicio())))).fase).toBe('revelando')
  })
})

describe('convite da primeira vez', () => {
  it('aparece uma vez por aparelho', () => {
    const m = new Map<string, string>()
    const armazem = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
    expect(jaConvidou(armazem)).toBe(false)
    marcarConvite(armazem)
    expect(jaConvidou(armazem)).toBe(true)
  })

  it('sem armazenamento, não pergunta e não quebra', () => {
    const quebrado = { getItem: () => { throw new Error('bloqueado') }, setItem: () => { throw new Error('bloqueado') } }
    expect(jaConvidou(quebrado)).toBe(true)
    expect(() => marcarConvite(quebrado)).not.toThrow()
  })
})
