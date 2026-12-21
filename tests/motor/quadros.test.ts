import { describe, expect, it } from 'vitest'
import { aplicar, aplicarComQuadros, criarPartida } from '../../src/motor'
import type { Estado } from '../../src/motor'
import { PERSONAGENS } from '../../src/motor/dados'

function nova(seed: number): Estado {
  const ids = PERSONAGENS.slice(0, 24)
  return criarPartida({ seed, decks: [ids.slice(0, 12), ids.slice(12)] })
}

/** Joga a primeira carta da mão no local 0 (se der) e confirma os dois lados. */
function turno(e: Estado) {
  let s = e
  for (const lado of [0, 1] as const) {
    const uid = s.jogadores[lado].mao[0]!
    try {
      s = aplicar(s, { tipo: 'jogar', jogador: lado, uid, local: 0 })
    } catch {
      /* sem energia: só confirma */
    }
    if (lado === 0) s = aplicar(s, { tipo: 'confirmar', jogador: 0 })
  }
  return s
}

describe('aplicarComQuadros', () => {
  it('o último quadro é o estado final e bate com aplicar', () => {
    const antes = turno(nova(5))
    const acao = { tipo: 'confirmar' as const, jogador: 1 as const }
    const { estado, quadros } = aplicarComQuadros(antes, acao)
    expect(estado).toEqual(aplicar(antes, acao))
    expect(quadros.length).toBeGreaterThan(1)
    expect(quadros.at(-1)).toEqual(estado)
  })

  it('é determinístico: mesma seed e ações, mesmos quadros', () => {
    const a = aplicarComQuadros(turno(nova(9)), { tipo: 'confirmar', jogador: 1 })
    const b = aplicarComQuadros(turno(nova(9)), { tipo: 'confirmar', jogador: 1 })
    expect(a.quadros).toEqual(b.quadros)
  })

  it('confirmar sem o outro lado pronto não gera quadros', () => {
    const { quadros } = aplicarComQuadros(nova(3), { tipo: 'confirmar', jogador: 0 })
    expect(quadros).toEqual([])
  })
})
