import type { Carta, Categoria, TipoCarta } from '../src/dados/tipos'

const CABECALHO = ['id', 'nome', 'tipo', 'categoria', 'custo', 'poder', 'habilidade', 'frase', 'imagem']
const TIPOS: TipoCarta[] = ['personagem', 'token', 'local']
const CATEGORIAS: Categoria[] = ['ao_revelar', 'constante', 'condicional', 'sem_habilidade']

/** CSV no formato RFC 4180: vírgula, aspas duplas, "" para aspas dentro do campo. */
export function lerCsv(texto: string): string[][] {
  const linhas: string[][] = []
  let campo = ''
  let linha: string[] = []
  let aspas = false
  const t = texto.replace(/^\uFEFF/, '')
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (aspas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++ }
      else if (c === '"') aspas = false
      else campo += c
    } else if (c === '"') aspas = true
    else if (c === ',') { linha.push(campo); campo = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++
      linha.push(campo); campo = ''
      if (linha.some((v) => v !== '')) linhas.push(linha)
      linha = []
    } else campo += c
  }
  if (aspas) throw new Error('CSV termina com aspas abertas')
  linha.push(campo)
  if (linha.some((v) => v !== '')) linhas.push(linha)
  return linhas
}

function inteiro(valor: string, campo: string, onde: string, erros: string[]): number {
  if (!/^-?\d+$/.test(valor)) { erros.push(`${onde}: ${campo} "${valor}" não é um número inteiro`); return 0 }
  return Number(valor)
}

/**
 * Converte e valida o cartas.csv. `existeImagem` diz se o arquivo de arte existe.
 * Devolve as cartas e a lista de erros (vazia quando está tudo certo).
 */
export function converterCartas(
  texto: string,
  existeImagem: (arquivo: string) => boolean,
): { cartas: Carta[]; erros: string[] } {
  const erros: string[] = []
  const [cab, ...linhas] = lerCsv(texto)
  if (!cab || cab.join(',') !== CABECALHO.join(',')) {
    return { cartas: [], erros: [`cabeçalho deve ser: ${CABECALHO.join(',')}`] }
  }
  const cartas: Carta[] = []
  const ids = new Set<string>()
  linhas.forEach((cols, i) => {
    const onde = `linha ${i + 2}`
    if (cols.length !== CABECALHO.length) {
      erros.push(`${onde}: ${cols.length} colunas, esperado ${CABECALHO.length}`)
      return
    }
    const [id, nome, tipo, categoria, custo, poder, habilidade, frase, imagem] = cols as [
      string, string, string, string, string, string, string, string, string,
    ]
    const aqui = `${onde} (${id})`
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) erros.push(`${aqui}: id deve ser minúsculo com hífens`)
    if (ids.has(id)) erros.push(`${aqui}: id duplicado`)
    ids.add(id)
    if (!nome) erros.push(`${aqui}: sem nome`)
    if (!TIPOS.includes(tipo as TipoCarta)) { erros.push(`${aqui}: tipo "${tipo}" inválido`); return }

    const imagens = imagem.split('|').filter(Boolean)
    if (imagens.length === 0) erros.push(`${aqui}: sem imagem`)
    for (const arq of imagens) if (!existeImagem(arq)) erros.push(`${aqui}: arte ${arq} não encontrada`)

    if (tipo === 'local') {
      if (categoria || custo || poder) erros.push(`${aqui}: local não tem categoria, custo nem poder`)
      cartas.push({ id, nome, tipo, habilidade, frase, imagens })
      return
    }

    if (!CATEGORIAS.includes(categoria as Categoria)) { erros.push(`${aqui}: categoria "${categoria}" inválida`); return }
    const cat = categoria as Categoria
    const ehAoRevelar = habilidade.startsWith('Ao Revelar:')
    const ehConstante = habilidade.startsWith('Constante:')
    if (cat === 'ao_revelar' && !ehAoRevelar) erros.push(`${aqui}: ao_revelar sem o prefixo "Ao Revelar:"`)
    if (cat === 'constante' && !ehConstante) erros.push(`${aqui}: constante sem o prefixo "Constante:"`)
    if (cat === 'condicional' && (!habilidade || ehAoRevelar || ehConstante)) {
      erros.push(`${aqui}: condicional precisa de texto sem prefixo`)
    }
    if (cat === 'sem_habilidade' && (habilidade || !frase)) erros.push(`${aqui}: sem_habilidade só tem frase`)

    cartas.push({
      id, nome, tipo: tipo as 'personagem' | 'token', categoria: cat,
      custo: inteiro(custo, 'custo', aqui, erros),
      poder: inteiro(poder, 'poder', aqui, erros),
      habilidade, frase, imagens,
    })
  })
  return { cartas, erros }
}
