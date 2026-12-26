import type { Explicacao } from './tipos'
import dados from './explicacoes.json'

const EXPLICACOES = dados as Record<string, Explicacao[]>

export const explicacoesDe = (cartaId: string): Explicacao[] => EXPLICACOES[cartaId] ?? []
