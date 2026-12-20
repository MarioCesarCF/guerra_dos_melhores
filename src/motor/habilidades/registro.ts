// Registro das habilidades por id de carta (personagens, tokens e locais).
import type { CartaInst, Estado, Lado } from '../tipos'

/** Contexto de execução: o rascunho do estado e as operações que podem pausar para escolha. */
export type Ctx = {
  e: Estado
  /** Pede ao jogador para escolher entre `opcoes` (uids). Pausa a resolução se ainda não respondeu. */
  escolher(jogador: Lado, tipo: 'alvos' | 'descartar', opcoes: string[], min: number, max: number, origem: string): string[]
  /** Sorteia `n` uids; com o Vegapunk do `dono` em campo, o dono escolhe. */
  aleatorios(dono: Lado, opcoes: string[], n: number, origem: string): string[]
  /** Sorteia um local entre `opcoes`; com o Vegapunk, o dono escolhe (ver locais como alvo). */
  localAleatorio(dono: Lado, opcoes: number[], origem: string): number | null
}

export type BonusLocal = { lado: Lado; local: number; valor: number }

export type Habilidade = {
  /** Ao Revelar (personagens) ou ao aparecer (locais). */
  aoRevelar?(ctx: Ctx, c: CartaInst): void
  /** Constante: quanto esta fonte soma ao Poder de `alvo` (pode ser negativo). */
  poderDe?(e: Estado, fonte: CartaInst, alvo: CartaInst): number
  /** Constante que depende do Poder de outras cartas (Luffy). Calculado por último. */
  poderProprio?(e: Estado, c: CartaInst): number
  /** Bônus no total de um local, não numa carta (Kid, One Piece). */
  bonusLocal?(e: Estado, fonte: CartaInst): BonusLocal[]
  inicioDoTurno?(ctx: Ctx, c: CartaInst): void
  fimDoTurno?(ctx: Ctx, c: CartaInst): void
  /** Chamado depois que a carta foi destruída (ela já está no descarte). */
  aoSerDestruida?(ctx: Ctx, c: CartaInst, local: number, poderAntes: number): void
}

/** Efeitos de local que acontecem em momentos do turno. Os efeitos passivos ficam no núcleo. */
export type HabilidadeLocal = {
  aoAparecer?(ctx: Ctx, local: number): void
  inicioDoTurno?(ctx: Ctx, local: number): void
  fimDoTurno?(ctx: Ctx, local: number): void
}

const REGISTRO: Record<string, Habilidade> = {}
const LOCAIS: Record<string, HabilidadeLocal> = {}

export function registrarLocal(id: string, h: HabilidadeLocal): void {
  if (LOCAIS[id]) throw new Error(`local registrado duas vezes: ${id}`)
  LOCAIS[id] = h
}

export function habilidadeLocal(id: string): HabilidadeLocal | undefined {
  return LOCAIS[id]
}

export function registrar(id: string, h: Habilidade): void {
  if (REGISTRO[id]) throw new Error(`habilidade registrada duas vezes: ${id}`)
  REGISTRO[id] = h
}

export function habilidade(id: string): Habilidade | undefined {
  return REGISTRO[id]
}

export function idsRegistrados(): string[] {
  return [...Object.keys(REGISTRO), ...Object.keys(LOCAIS)]
}
