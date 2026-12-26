// Tira do regras.md as explicações de "Como ler cada carta" e liga cada uma às cartas de que ela fala.
import type { Carta, Explicacao } from '../src/dados/tipos'

const SECAO = '## Como ler cada carta'
const SUBSECAO = '### Combinações'

/** Como o regras.md chama as cartas cujo nome impresso é outro. */
export const APELIDOS: Record<string, string> = {
  Luffy: 'luffy', Sanji: 'sanji', Hancock: 'boa-hancock', Nami: 'nami', Zoro: 'zoro', Brook: 'brook', Usopp: 'usopp',
  Robin: 'robin', Fujitora: 'fujitora', Smoker: 'smoker', Akainu: 'akainu', Ace: 'ace', Law: 'law', Kuma: 'kuma',
  Kizaru: 'kizaru', Caesar: 'caesar', Shanks: 'shanks', Teach: 'teach', Kid: 'kid', Roger: 'roger', Dragon: 'dragon',
  Aokiji: 'aokiji', Newgate: 'newgate', Marco: 'marco', Ryokugyu: 'ryokugyu', Garp: 'garp', Sabo: 'sabo',
  Mihawk: 'mihawk', Buggy: 'buggy', Shiryu: 'shiryu', Pudding: 'pudding', Jozu: 'jozu', Saul: 'jaguar-d-saul',
  Vivi: 'vivi', Shirahoshi: 'shirahoshi', Rebeca: 'rebeca', Hina: 'hina', Mansherry: 'mansherry', Shu: 'shu',
  Ivankov: 'ivankov', Vegapunk: 'vegapunk', Moria: 'moria',
}

/** Combinações que são regra geral, sem carta nenhuma: ficam de fora. */
export const REGRAS_GERAIS = ['Prioridade de revelação']

/** Linhas [1ª coluna, 2ª coluna] das tabelas de um trecho, sem cabeçalho nem negrito. */
function linhasDaTabela(trecho: string): [string, string][] {
  return trecho
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .map((l) => l.replace(/\*\*/g, '').split('|').slice(1, -1).map((c) => c.trim()))
    .filter((c) => c.length === 2 && !/^-+$/.test(c[0]!) && c[1] !== 'Como funciona')
    .map((c) => [c[0]!, c[1]!])
}

/** Cartas citadas num texto. O nome mais longo ganha: "Arlong Park" não conta como "Arlong". */
function citadas(texto: string, nomes: Map<string, string>): string[] {
  const alternativas = [...nomes.keys()]
    .sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp(`(?<![\\p{L}\\d])(?:${alternativas.join('|')})(?![\\p{L}\\d])`, 'gu')
  return [...new Set([...texto.matchAll(re)].map((m) => nomes.get(m[0])!))]
}

/**
 * Na 1ª tabela, a explicação vale para as cartas da 1ª coluna, e todo nome tem de ser conhecido. Em
 * "Combinações", vale para todas as cartas citadas na linha.
 */
export function lerExplicacoes(
  regras: string,
  cartas: Carta[],
): { explicacoes: Record<string, Explicacao[]>; erros: string[] } {
  const erros: string[] = []
  const explicacoes: Record<string, Explicacao[]> = {}
  const ids = new Set(cartas.map((c) => c.id))
  const nomes = new Map(cartas.map((c) => [c.nome, c.id]))
  for (const [apelido, id] of Object.entries(APELIDOS)) {
    if (!ids.has(id)) erros.push(`apelido "${apelido}" aponta para a carta inexistente ${id}`)
    nomes.set(apelido, id)
  }

  const texto = regras.replaceAll('\r\n', '\n')
  const inicio = texto.indexOf(`${SECAO}\n`)
  const meio = texto.indexOf(`${SUBSECAO}\n`, inicio)
  if (inicio < 0 || meio < 0) return { explicacoes, erros: [...erros, `faltam as seções "${SECAO}" e "${SUBSECAO}"`] }
  const proxima = texto.indexOf('\n## ', meio)
  const porCarta = linhasDaTabela(texto.slice(inicio, meio))
  const combinacoes = linhasDaTabela(texto.slice(meio, proxima < 0 ? undefined : proxima))
  if (!porCarta.length || !combinacoes.length) erros.push(`tabela vazia em "${SECAO}"`)

  const juntar = (id: string, e: Explicacao) => (explicacoes[id] ??= []).push(e)
  for (const [coluna, explicacao] of porCarta) {
    for (const nome of coluna.split(/[,/]/).map((n) => n.trim())) {
      const id = nomes.get(nome)
      if (id) juntar(id, { texto: explicacao })
      else erros.push(`"${nome}" não é uma carta conhecida`)
    }
  }
  for (const [caso, explicacao] of combinacoes) {
    if (REGRAS_GERAIS.includes(caso)) continue
    const quais = citadas(`${caso} | ${explicacao}`, nomes)
    if (!quais.length) erros.push(`a combinação "${caso}" não cita nenhuma carta`)
    for (const id of quais) {
      // linha só sobre a própria carta: o título repetiria o nome dela
      juntar(id, nomes.get(caso) === id ? { texto: explicacao } : { caso, texto: explicacao })
    }
  }
  return { explicacoes, erros }
}
