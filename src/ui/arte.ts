import { carta, cartaDeJogo } from '../motor/dados'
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

export const nomeCarta = (cartaId: string) => carta(cartaId).nome

/** Poder impresso, para colorir o Poder atual (verde sobe, vermelho desce). */
export const poderImpresso = (cartaId: string) => cartaDeJogo(cartaId).poder
