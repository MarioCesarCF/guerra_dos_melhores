import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { converterCartas, lerCsv } from '../scripts/cartas-lib'

const CAB = 'id,nome,tipo,categoria,custo,poder,habilidade,frase,imagem'
const sempre = () => true

describe('lerCsv', () => {
  it('lê campos com vírgula, aspas e quebra CRLF', () => {
    expect(lerCsv('a,"b, c","d ""e"""\r\n1,2,3\n')).toEqual([
      ['a', 'b, c', 'd "e"'],
      ['1', '2', '3'],
    ])
  })
})

describe('converterCartas', () => {
  it('converte personagem, token e local', () => {
    const csv = [
      CAB,
      'koby,Koby,personagem,condicional,1,4,Esta carta pode ser movida a cada turno,,koby.png',
      'mini-buggy,Mini Buggy,token,sem_habilidade,1,-1,,Pompa!,mini-buggy.png',
      'zou,Zou,local,,,,Troca.,,zou.png|zou-2.png',
    ].join('\n')
    const { cartas, erros } = converterCartas(csv, sempre)
    expect(erros).toEqual([])
    expect(cartas[1]).toMatchObject({ custo: 1, poder: -1 })
    expect(cartas[2]).toEqual({ id: 'zou', nome: 'Zou', tipo: 'local', habilidade: 'Troca.', frase: '', imagens: ['zou.png', 'zou-2.png'] })
  })

  it('acusa id duplicado, arte faltando, prefixo errado e número inválido', () => {
    const csv = [
      CAB,
      'a,A,personagem,ao_revelar,1,x,Constante: algo,,a.png',
      'a,A2,personagem,sem_habilidade,1,1,,frase,falta.png',
    ].join('\n')
    const { erros } = converterCartas(csv, (arq) => arq !== 'falta.png')
    expect(erros.join('\n')).toMatch(/prefixo "Ao Revelar:"/)
    expect(erros.join('\n')).toMatch(/poder "x"/)
    expect(erros.join('\n')).toMatch(/id duplicado/)
    expect(erros.join('\n')).toMatch(/falta\.png não encontrada/)
  })

  it('o cartas.csv do projeto é válido e tem todas as artes', () => {
    const raiz = join(import.meta.dirname, '..')
    const texto = readFileSync(join(raiz, 'docs/cartas.csv'), 'utf8')
    const { cartas, erros } = converterCartas(texto, (arq) => existsSync(join(raiz, 'assets/originais/artes-id', arq)))
    expect(erros).toEqual([])
    expect(cartas).toHaveLength(107)
  })
})
