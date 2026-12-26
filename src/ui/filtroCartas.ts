// Busca e filtros das cartas, sem React. A montagem de decks (Fase 5) usa os mesmos.
import { CARTAS } from '../dados/cartas'
import type { Carta, Categoria, TipoCarta } from '../dados/tipos'

export type Filtro = { texto: string; tipo: TipoCarta | null; categoria: Categoria | null; custo: number | null }

export const SEM_FILTRO: Filtro = { texto: '', tipo: null, categoria: null, custo: null }

export const NOME_TIPO: Record<TipoCarta, string> = { personagem: 'Personagens', token: 'Cartas criadas', local: 'Locais' }
export const NOME_CATEGORIA: Record<Categoria, string> = {
  ao_revelar: 'Ao Revelar', constante: 'Constante', condicional: 'Condicional', sem_habilidade: 'Sem habilidade',
}
export const TIPOS = Object.keys(NOME_TIPO) as TipoCarta[]
export const CATEGORIAS = Object.keys(NOME_CATEGORIA) as Categoria[]
export const CUSTOS = [...new Set(CARTAS.flatMap((c) => (c.tipo === 'local' ? [] : [c.custo])))].sort((a, b) => a - b)

const simples = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\d]+/gu, ' ').trim().toLowerCase()

/** Local não tem categoria nem custo: some quando um desses filtros está ligado. */
export function filtrar(f: Filtro, cartas: Carta[] = CARTAS): Carta[] {
  const busca = simples(f.texto)
  return cartas.filter((c) => {
    if (f.tipo && c.tipo !== f.tipo) return false
    if (busca && !simples(c.nome).includes(busca)) return false
    if (c.tipo === 'local') return f.categoria === null && f.custo === null
    return (f.categoria === null || c.categoria === f.categoria) && (f.custo === null || c.custo === f.custo)
  })
}

/** Grupos na ordem personagens, criadas e locais; em cada um, por custo e depois por nome. */
export function agrupar(cartas: Carta[]): { tipo: TipoCarta; cartas: Carta[] }[] {
  const custo = (c: Carta) => (c.tipo === 'local' ? 0 : c.custo)
  return TIPOS.map((tipo) => ({
    tipo,
    cartas: cartas.filter((c) => c.tipo === tipo).sort((a, b) => custo(a) - custo(b) || a.nome.localeCompare(b.nome, 'pt-BR')),
  })).filter((g) => g.cartas.length > 0)
}
