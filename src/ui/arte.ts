import { carta, cartaDeJogo } from '../motor/dados'
import { nomeLocal } from '../motor/nucleo'
import type { Estado } from '../motor'
import type { Verso } from './sessao'

const base = import.meta.env.BASE_URL

const webp = (arquivo: string) => `${base}img/${arquivo.replace(/\.png$/, '.webp')}`

/** Arte de uma carta (`indice` escolhe entre as artes alternativas). */
export function urlCarta(cartaId: string, indice = 0): string {
  const imgs = carta(cartaId).imagens
  return webp(imgs[indice] ?? imgs[0]!)
}

export const urlVerso = (v: Verso) => webp(`verso-${v}.png`)
export const urlVersoLocal = () => webp('verso-local.png')

/** Nome do local para mostrar na tela: não entrega o que ainda não foi revelado. */
export function nomeLocalVisivel(e: Estado, local: number): string {
  const l = e.locais[local]!
  return l.revelado ? nomeLocal(e, local) : `Local ${l.posicao + 1} (oculto)`
}

export const nomeCarta = (cartaId: string) => carta(cartaId).nome
export const habilidadeDe = (cartaId: string) => carta(cartaId).habilidade

/** Poder impresso, para colorir o Poder atual (verde sobe, vermelho desce). */
export const poderImpresso = (cartaId: string) => cartaDeJogo(cartaId).poder
