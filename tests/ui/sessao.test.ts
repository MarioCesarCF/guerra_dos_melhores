import { describe, expect, it } from 'vitest'
import { sortearDeck, motivoDeckInvalido, TAMANHO_DECK } from '../../src/dados/decks'
import { PERSONAGENS } from '../../src/motor/dados'
import { confirmar, continuar, depoisDaRevelacao, desistir, escolher, novaSessao, planejar, podeReabrir, reabrir } from '../../src/ui/sessao'
import type { Sessao } from '../../src/ui/sessao'
import { ler, salvar } from '../../src/ui/persistencia'
import { naMao, partida } from '../motor/util'

const abertura = (seed = 1) =>
  novaSessao({
    seed, decks: [sortearDeck(seed), sortearDeck(seed + 100)], nomes: ['', ' Ana '], versos: ['merry', 'caveira'],
  })
/** Já depois da abertura. */
const nova = (seed = 1): Sessao => depoisDaRevelacao(abertura(seed))

describe('decks', () => {
  it('sorteia 12 personagens distintos, sempre os mesmos para a mesma seed', () => {
    const d = sortearDeck(7)
    expect(d).toHaveLength(TAMANHO_DECK)
    expect(new Set(d).size).toBe(TAMANHO_DECK)
    expect(d.every((id) => PERSONAGENS.includes(id))).toBe(true)
    expect(sortearDeck(7)).toEqual(d)
    expect(sortearDeck(8)).not.toEqual(d)
  })
  it('valida tamanho, repetidas e tokens', () => {
    expect(motivoDeckInvalido(sortearDeck(1))).toBeNull()
    expect(motivoDeckInvalido(['luffy'])).not.toBeNull()
    expect(motivoDeckInvalido(Array(12).fill('luffy'))).not.toBeNull()
    expect(motivoDeckInvalido([...sortearDeck(1).slice(0, 11), 'areia'])).not.toBeNull()
  })
})

describe('fluxo da sessão', () => {
  it('abre mostrando o 1º local virar, sem mudar a partida', () => {
    const s = abertura()
    expect(s.fase).toBe('revelando')
    expect(s.antes!.locais.some((l) => l.revelado)).toBe(false)
    expect(s.quadros).toEqual([s.estado])
    expect(s.estado.locais[0]!.revelado).toBe(true)
  })

  it('depois da abertura, vai para a privacidade do jogador 1 e usa nomes padrão', () => {
    const s = nova()
    expect(s.fase).toBe('privacidade')
    expect(s.lado).toBe(0)
    expect(s.nomes).toEqual(['Jogador 1', 'Ana'])
  })

  it('1º confirma → privacidade do 2º → 2º confirma → revelação', () => {
    let s = continuar(nova())
    expect(s.fase).toBe('planejando')
    s = confirmar(s)
    expect(s.fase).toBe('privacidade')
    expect(s.lado).toBe(1)
    s = continuar(s)
    expect(s.fase).toBe('planejando')
    s = confirmar(s)
    expect(s.fase).toBe('revelando')
    expect(s.quadros.length).toBeGreaterThan(0)
    s = depoisDaRevelacao(s)
    expect(s.fase).toBe('privacidade')
    expect(s.lado).toBe(0)
    expect(s.estado.turno).toBe(2)
  })

  it('quem confirmou volta atrás só até o outro pegar o celular', () => {
    const inicio = nova()
    expect(podeReabrir(inicio)).toBe(false)
    const antes = continuar(inicio)
    const passou = confirmar(antes)
    expect(podeReabrir(passou)).toBe(true)
    expect(reabrir(passou)).toMatchObject({ fase: 'planejando', lado: 0, estado: antes.estado })
    const doOutro = continuar(passou)
    expect(podeReabrir(doOutro)).toBe(false)
    expect(() => reabrir(doOutro)).toThrow()
    expect(podeReabrir(depoisDaRevelacao(confirmar(doOutro)))).toBe(false)
  })

  it('só o jogador da vez planeja', () => {
    const s = continuar(nova())
    const uid = s.estado.jogadores[1].mao[0]!
    expect(() => planejar(s, { tipo: 'jogar', jogador: 1, uid, local: 0 })).toThrow()
  })

  it('jogada inválida lança o motivo do motor', () => {
    const s = continuar(nova())
    expect(() => planejar(s, { tipo: 'jogar', jogador: 0, uid: 'nao-existe', local: 0 })).toThrow(/mão/)
  })

  it('desistir termina a partida com vitória do outro', () => {
    const s = desistir(continuar(nova()), 0)
    expect(s.fase).toBe('fim')
    expect(s.estado.resultado).toMatchObject({ vencedor: 1, motivo: 'desistencia' })
  })

  it('uma partida inteira chega ao fim', () => {
    let s = nova(3)
    for (let i = 0; i < 40 && s.fase !== 'fim'; i++) {
      if (s.fase === 'privacidade') s = continuar(s)
      else if (s.fase === 'planejando') s = confirmar(s)
      else if (s.fase === 'revelando') s = depoisDaRevelacao(s)
      else s = escolher(s, s.estado.aguardando!.opcoes.slice(0, s.estado.aguardando!.min))
    }
    expect(s.fase).toBe('fim')
    expect(s.estado.resultado).not.toBeNull()
    expect(s.estado.turno).toBe(6)
  })
})

describe('escolha pendente (Sabo)', () => {
  it('mostra a privacidade do dono mesmo que ele já estivesse com o celular', () => {
    const estado = partida()
    estado.jogadores[0].energia = 10
    const sabo = naMao(estado, 0, 'sabo')
    let s: Sessao = { ...nova(), estado, fase: 'planejando', lado: 0, quadros: [], depois: 'planejando' }
    s = planejar(s, { tipo: 'jogar', jogador: 0, uid: sabo, local: 0 })
    s = confirmar(s)
    s = continuar(s)
    s = confirmar(s) // jogador 1 confirma
    expect(s.fase).toBe('revelando')
    s = depoisDaRevelacao(s)
    expect(s.estado.aguardando).toMatchObject({ jogador: 0, tipo: 'descartar' })
    expect(s.fase).toBe('privacidade')
    expect(s.lado).toBe(0)
    expect(s.depois).toBe('escolhendo')
    s = continuar(s)
    expect(s.fase).toBe('escolhendo')
    s = escolher(s, [])
    expect(s.fase).toBe('revelando')
    expect(s.estado.aguardando).toBeNull()
  })
})

describe('persistência', () => {
  function armazem() {
    const m = new Map<string, string>()
    return {
      setItem: (k: string, v: string) => void m.set(k, v),
      getItem: (k: string) => m.get(k) ?? null,
      removeItem: (k: string) => void m.delete(k),
    }
  }

  it('salva e retoma no mesmo ponto', () => {
    const a = armazem()
    const s = nova()
    salvar(s, a)
    expect(ler(a)).toEqual(s)
  })

  it('recarregar no meio do planejamento volta pela tela de privacidade do mesmo jogador', () => {
    const a = armazem()
    salvar(continuar(nova()), a)
    const r = ler(a)!
    expect(r.fase).toBe('privacidade')
    expect(r.lado).toBe(0)
    expect(r.depois).toBe('planejando')
    expect(continuar(r).fase).toBe('planejando')
  })

  it('retoma uma revelação interrompida já no passo seguinte', () => {
    const a = armazem()
    let s = confirmar(continuar(nova()))
    s = confirmar(continuar(s))
    expect(s.fase).toBe('revelando')
    salvar(s, a)
    const r = ler(a)!
    expect(r.fase).toBe('privacidade')
    expect(r.estado.turno).toBe(2)
  })

  it('partida terminada apaga o salvo; dado quebrado é ignorado', () => {
    const a = armazem()
    salvar(continuar(nova()), a)
    salvar(desistir(continuar(nova()), 0), a)
    expect(ler(a)).toBeNull()
    a.setItem('gdm.sessao', '{lixo')
    expect(ler(a)).toBeNull()
  })
})
