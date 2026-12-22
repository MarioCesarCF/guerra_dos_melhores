import { describe, expect, it } from 'vitest'
import { aplicar, criarPartida, motivoInvalido } from '../../src/motor'
import type { Estado, Lado } from '../../src/motor'
import cartas from '../../src/dados/cartas.json'
import { PERSONAGENS } from '../../src/motor/dados'
import { habilidade, habilidadeLocal } from '../../src/motor/habilidades/registro'

describe('validador', () => {
  it('toda carta com habilidade tem implementação registrada', () => {
    const faltando = cartas
      .filter((c) => c.habilidade)
      .filter((c) => (c.tipo === 'local' ? !habilidadeLocal(c.id) : !habilidade(c.id)))
      .map((c) => c.id)
    expect(faltando).toEqual([])
  })
})

/** Jogador aleatório: tenta jogar cartas da mão em locais aleatórios e confirma. */
function jogarAleatorio(e: Estado, lado: Lado, sorte: () => number): Estado {
  let s = e
  for (const uid of [...s.jogadores[lado].mao]) {
    if (sorte() < 0.3) continue
    const local = Math.floor(sorte() * 3)
    const a = { tipo: 'jogar' as const, jogador: lado, uid, local }
    if (!motivoInvalido(s, a)) s = aplicar(s, a)
  }
  return aplicar(s, { tipo: 'confirmar', jogador: lado })
}

function partidaAleatoria(seed: number): Estado {
  let r = seed
  const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648)
  const embaralhados = [...PERSONAGENS].sort(() => sorte() - 0.5)
  let e = criarPartida({ seed, decks: [embaralhados.slice(0, 12), embaralhados.slice(12, 24)] })
  for (let passos = 0; !e.resultado && passos < 500; passos++) {
    if (e.aguardando) {
      const { opcoes, min, max, jogador } = e.aguardando
      const n = min + Math.floor(sorte() * (max - min + 1))
      e = aplicar(e, { tipo: 'escolher', jogador, uids: opcoes.slice(0, n) })
    } else if (!e.jogadores[0].confirmou) e = jogarAleatorio(e, 0, sorte)
    else e = jogarAleatorio(e, 1, sorte)
  }
  return e
}

describe('partidas simuladas', () => {
  // 300 partidas em blocos, para nenhum encostar no tempo limite em máquina ocupada
  it.each([1, 51, 101, 151, 201, 251])('50 partidas aleatórias a partir da seed %i terminam sem erro', (primeira) => {
    for (let seed = primeira; seed < primeira + 50; seed++) {
      const e = partidaAleatoria(seed)
      expect(e.resultado, `seed ${seed}`).not.toBeNull()
      expect(e.turno).toBeGreaterThanOrEqual(6)
      for (const c of Object.values(e.cartas)) {
        if (c.zona === 'campo') expect(e.locais[c.local!]!.removido, `seed ${seed} ${c.cartaId}`).toBe(false)
      }
      for (const lado of [0, 1] as const) for (let i = 0; i < 3; i++) {
        const n = Object.values(e.cartas).filter((c) => c.zona === 'campo' && c.local === i && c.dono === lado).length
        expect(n, `seed ${seed} local ${i}`).toBeLessThanOrEqual(4)
      }
    }
  })

  it('a mesma seed reproduz a partida inteira', () => {
    expect(partidaAleatoria(77)).toEqual(partidaAleatoria(77))
  })
})
