// Percussão. O jogo toca gravações de tambores de verdade (`public/sons`), da biblioteca VCSL, em
// domínio público (CC0). Enquanto elas não carregam, ou se falharem, vale a batida calculada daqui: a pele vibra em vários modos que não são harmônicos
// entre si (é o que separa um tambor de um "bip"), mais o estalo da batida e o eco curto da sala.
import type { Peca } from './musicas'

type Corpo = {
  /** afinação do modo mais grave, em Hz, e quanto ele demora a sumir, em segundos */
  tom: number
  some: number
  modos: number[]
  /** quanto o tom começa acima, porque a batida estica a pele */
  estica: number
  corpo: number
  /** ruído da batida e da esteira: força, corte em Hz, duração; `agudo` fica só com o chiado */
  ruidos: { forca: number; corte: number; some: number; agudo?: boolean; ataque?: number }[]
  dur: number
  volume: number
}

const PELE = [1, 1.59, 2.14, 2.3, 2.65, 2.92, 3.5]

const CORPOS: Record<Peca, Corpo> = {
  // tambor grande, de baqueta macia
  T: { tom: 82, some: 0.3, modos: PELE, estica: 0.22, corpo: 1, dur: 0.95, volume: 1,
    ruidos: [{ forca: 1.6, corte: 700, some: 0.016 }, { forca: 0.25, corte: 2800, some: 0.006 }] },
  // tambor de mão
  t: { tom: 205, some: 0.12, modos: PELE, estica: 0.1, corpo: 1, dur: 0.45, volume: 0.7,
    ruidos: [{ forca: 0.9, corte: 2200, some: 0.009 }, { forca: 0.2, corte: 900, some: 0.03 }] },
  // caixa com esteira
  s: { tom: 190, some: 0.05, modos: PELE, estica: 0.12, corpo: 0.7, dur: 0.35, volume: 0.5,
    ruidos: [{ forca: 0.8, corte: 2500, some: 0.05, agudo: true }, { forca: 0.8, corte: 3000, some: 0.007 }] },
  // chocalho de sementes
  x: { tom: 0, some: 0, modos: [], estica: 0, corpo: 0, dur: 0.14, volume: 0.15,
    ruidos: [{ forca: 1, corte: 4500, some: 0.022, agudo: true, ataque: 0.012 }] },
  // sineta de metal
  a: { tom: 780, some: 0.12, modos: [1, 1.51, 2.4, 3.1], estica: 0, corpo: 1, dur: 0.5, volume: 0.2,
    ruidos: [{ forca: 0.3, corte: 4000, some: 0.004 }] },
}

/** Duas gravações por peça. No chocalho e na sineta, a primeira é a da batida forte. */
export const GRAVACOES: Record<Peca, string> = { T: 'bumbo', t: 'conga', s: 'caixa', x: 'chocalho', a: 'sineta' }
export const gravacaoDe = (peca: Peca, forca: number, sorte = Math.random): string => {
  const segunda = peca === 'x' || peca === 'a' ? forca < 1 : sorte() < 0.5
  return `${GRAVACOES[peca]}-${segunda ? 2 : 1}`
}
export const volumeDe = (peca: Peca) => CORPOS[peca].volume

const SALA = [[0.013, 0.2], [0.021, 0.16], [0.034, 0.12], [0.055, 0.08], [0.081, 0.05]] as const

/** Uma batida pronta para tocar, com pico em 1. Cada chamada sai um pouco diferente. */
export function gerarBatida(peca: Peca, taxa: number, sorte = Math.random): Float32Array<ArrayBuffer> {
  const c = CORPOS[peca]
  const som = new Float32Array(Math.round(c.dur * taxa))
  // sumir aos poucos por multiplicação: exp() a cada amostra pesaria no celular
  const queda = (some: number) => Math.exp(-1 / (some * taxa))
  const varia = (quanto: number) => 1 + (sorte() * 2 - 1) * quanto
  const tom = c.tom * varia(0.015)
  const relaxa = queda(0.028)
  c.modos.forEach((m, k) => {
    let forca = (c.corpo / (1 + k * 0.75)) * varia(0.25)
    const cai = queda((c.some / (1 + k * 0.55)) * varia(0.1))
    const passo = (2 * Math.PI * tom * m) / taxa
    let fase = 0
    let estica = c.estica
    for (let i = 0; i < som.length && forca > 0.0005; i++) {
      fase += passo * (1 + estica)
      som[i]! += Math.sin(fase) * forca
      forca *= cai
      estica *= relaxa
    }
  })
  for (const r of c.ruidos) {
    const a = 1 - Math.exp((-2 * Math.PI * r.corte) / taxa)
    const ataque = (r.ataque ?? 0.0005) * taxa
    const cai = queda(r.some)
    let forca = r.forca
    let grave = 0
    for (let i = 0; i < som.length && forca > 0.0005; i++) {
      const n = sorte() * 2 - 1
      grave += a * (n - grave)
      som[i]! += (r.agudo ? n - grave : grave) * forca * Math.min(1, i / ataque)
      forca *= cai
    }
  }
  const seco = som.map((v) => Math.tanh(v * 0.9))
  som.set(seco)
  for (const [atraso, forca] of SALA) {
    const d = Math.round(atraso * taxa)
    for (let i = d; i < som.length; i++) som[i]! += seco[i - d]! * forca
  }
  let pico = 0
  for (let i = 0; i < som.length; i++) {
    som[i]! *= Math.min(1, i / (0.001 * taxa), (som.length - i) / (0.03 * taxa))
    pico = Math.max(pico, Math.abs(som[i]!))
  }
  return som.map((v) => v / pico)
}
