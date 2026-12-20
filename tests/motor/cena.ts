// Monta uma cena de teste e joga uma carta.
import { poder } from '../../src/motor'
import type { Estado, Lado } from '../../src/motor'
import { energia, naMao, partida, turno } from './util'

export function cena(locais: string[] = ['ruinas', 'ruinas', 'ruinas'], seed = 1): Estado {
  const e = partida({ locais, seed })
  e.locais.forEach((l) => (l.revelado = true))
  return energia(e)
}

/** Joga `cartaId` do lado `lado` no `local` e resolve o turno. Devolve o estado e o uid. */
export function joga(e: Estado, lado: Lado, cartaId: string, local: number): [Estado, string] {
  energia(e)
  const uid = naMao(e, lado, cartaId)
  const s = lado === 0 ? turno(e, [[uid, local]]) : turno(e, [], [[uid, local]])
  return [s, uid]
}

export const p = (e: Estado, uid: string) => poder(e, uid)
export const de = (e: Estado, uid: string) => e.cartas[uid]!
