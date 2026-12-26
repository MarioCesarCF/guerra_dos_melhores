import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lerExplicacoes } from '../scripts/explicacoes-lib'
import { CARTAS } from '../src/dados/cartas'

const regras = (porCarta: string, combinacoes: string) => `# Regras

## Como ler cada carta

| Carta | Como funciona |
|---|---|
${porCarta}

### Combinações

| Caso | Como funciona |
|---|---|
${combinacoes}
`

describe('explicações do regras.md', () => {
  it('o arquivo de verdade não tem erro e cobre as duas tabelas', () => {
    const texto = readFileSync(join(import.meta.dirname, '../docs/regras.md'), 'utf8')
    const { explicacoes, erros } = lerExplicacoes(texto, CARTAS)
    expect(erros).toEqual([])
    expect(explicacoes['big-mom']!.length).toBeGreaterThan(3)
    expect(explicacoes['kuma']![0]!.texto).toContain('Embaralha a mão')
  })

  it('a linha vale para todas as cartas da 1ª coluna, sem o negrito', () => {
    const { explicacoes, erros } = lerExplicacoes(regras('| Chopper / Rumble Ball | Poder **atual**. |', '| Zou | Troca. |'), CARTAS)
    expect(erros).toEqual([])
    expect(explicacoes).toEqual({
      chopper: [{ texto: 'Poder atual.' }], 'rumble-ball': [{ texto: 'Poder atual.' }], zou: [{ texto: 'Troca.' }],
    })
  })

  it('a combinação vale para as cartas citadas, e Arlong Park não é o Arlong', () => {
    const { explicacoes } = lerExplicacoes(regras('| Zou | x |', '| Teach e Arlong Park | Anulam o Law. |'), CARTAS)
    expect(Object.keys(explicacoes).sort()).toEqual(['arlong-park', 'law', 'teach', 'zou'])
    expect(explicacoes['law']).toEqual([{ caso: 'Teach e Arlong Park', texto: 'Anulam o Law.' }])
  })

  it('nome desconhecido, combinação sem carta e seção que falta são erros', () => {
    const { erros } = lerExplicacoes(regras('| Fulano | x |', '| Nada aqui | y |'), CARTAS)
    expect(erros).toEqual(['"Fulano" não é uma carta conhecida', 'a combinação "Nada aqui" não cita nenhuma carta'])
    expect(lerExplicacoes('# Regras', CARTAS).erros).toHaveLength(1)
    expect(lerExplicacoes(regras('| Zou | x |', '| Zou | y |'), []).erros[0]).toContain('inexistente')
  })
})
