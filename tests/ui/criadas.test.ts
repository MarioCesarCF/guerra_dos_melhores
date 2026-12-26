import { describe, expect, it } from 'vitest'
import dados from '../../src/dados/cartas.json'
import { cartaDeJogo } from '../../src/motor/dados'
import { criadasPor } from '../../src/ui/criadas'

describe('cartas criadas por outras', () => {
  it('todo token aparece no detalhe de quem o cria, e só tokens aparecem', () => {
    const vistas = new Set(dados.flatMap((c) => criadasPor(c.id)))
    for (const id of vistas) expect(cartaDeJogo(id).tipo).toBe('token')
    expect([...vistas].sort()).toEqual(dados.filter((c) => c.tipo === 'token').map((c) => c.id).sort())
  })
})
