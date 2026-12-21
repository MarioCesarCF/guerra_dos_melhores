// API pública do motor.
import './habilidades/personagens'
import './habilidades/locais'

export { aplicar, aplicarComQuadros, criarPartida, energiaRestante, motivoInvalido, TAMANHO_DECK } from './resolucao'
export type { NovaPartida } from './resolucao'
export { custo, poder, totais, vencedor, visiveis, noLocal } from './nucleo'
export type * from './tipos'
