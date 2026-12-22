// O que o online guarda no aparelho: perfil, sala em andamento e jogadas ainda não confirmadas.
import { VERSOS } from '../ui/sessao'
import type { Verso } from '../ui/sessao'
import type { Local } from './sessao'

const PERFIL = 'gdm.online.perfil'
const SALA = 'gdm.online.sala'

export type PerfilSalvo = { apelido: string; verso: Verso }
export type SalaSalva = { codigo: string; local: Local | null }

function ler<T>(chave: string, vale: (v: Partial<T>) => boolean): T | null {
  try {
    const v = JSON.parse(localStorage.getItem(chave) ?? 'null') as Partial<T> | null
    return v && vale(v) ? (v as T) : null
  } catch {
    return null
  }
}

function salvar(chave: string, v: unknown): void {
  try {
    localStorage.setItem(chave, JSON.stringify(v))
  } catch {
    /* sem espaço ou modo privado: segue sem salvar */
  }
}

export const lerPerfil = () =>
  ler<PerfilSalvo>(PERFIL, (p) => typeof p.apelido === 'string' && VERSOS.includes(p.verso as Verso))
export const salvarPerfil = (p: PerfilSalvo) => salvar(PERFIL, p)

export const lerSalaSalva = () =>
  ler<SalaSalva>(SALA, (s) => typeof s.codigo === 'string' && (!s.local || Array.isArray(s.local.rascunho?.jogadas)))
export const salvarSala = (s: SalaSalva) => salvar(SALA, s)
export function esquecerSala(): void {
  try {
    localStorage.removeItem(SALA)
  } catch {
    /* ignora */
  }
}
