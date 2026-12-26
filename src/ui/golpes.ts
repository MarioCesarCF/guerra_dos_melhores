// O golpe das cartas que miram em alvos: o que sai da carta, o que estoura no alvo e como ele reage.
// Puro: sem React nem DOM. Quem mirou quem vem do evento `mirou` do motor.
import type { Assinatura, Particula } from './assinaturas'
import { ASSINATURA } from './assinaturas'

export type Reacao = 'treme' | 'pulsa' | 'puxa'
export type Golpe = {
  forma: Particula['forma']
  cor: string
  /** quantos projéteis (ou fios) por alvo */
  n: number
  /** tamanho, em fração da largura da carta */
  tam: number
  /** graus a somar para a forma apontar para o alvo; null = vai girando */
  giro: number | null
  /** desvio da linha reta no meio do caminho, em fração da distância */
  arco: number
  impacto: Assinatura
  reacao: Reacao
}

export const GOLPE: Record<string, Golpe> = {
  // três cortes que voam atravessados
  zoro: { forma: 'lamina', cor: '#4ade80', n: 3, tam: 1.5, giro: 90, arco: 0, impacto: ASSINATURA.zoro!, reacao: 'treme' },
  'boa-hancock': { forma: 'coracao', cor: '#ec4899', n: 3, tam: 0.6, giro: -90, arco: 0.18, impacto: ASSINATURA['boa-hancock']!, reacao: 'treme' },
  // o punho de magma
  akainu: { forma: 'chama', cor: '#dc2626', n: 1, tam: 1.3, giro: 90, arco: 0, impacto: ASSINATURA.akainu!, reacao: 'treme' },
  usopp: { forma: 'folha', cor: '#84cc16', n: 4, tam: 0.4, giro: null, arco: 0.3, impacto: ASSINATURA.usopp!, reacao: 'treme' },
  shu: { forma: 'nuvem', cor: '#b45309', n: 4, tam: 0.8, giro: null, arco: 0.12, impacto: ASSINATURA.shu!, reacao: 'treme' },
  pudding: { forma: 'coracao', cor: '#b45309', n: 2, tam: 0.6, giro: null, arco: 0.25, impacto: ASSINATURA.pudding!, reacao: 'treme' },
  nami: { forma: 'raio', cor: '#fde047', n: 2, tam: 0.7, giro: -90, arco: 0.08, impacto: ASSINATURA.nami!, reacao: 'treme' },
  // os fios vão até a carta e a trazem
  doflamingo: { forma: 'fio', cor: '#f9a8d4', n: 4, tam: 0.03, giro: 0, arco: 0, impacto: ASSINATURA.doflamingo!, reacao: 'puxa' },
  franky: { forma: 'estrela', cor: '#22d3ee', n: 4, tam: 0.55, giro: null, arco: 0.22, impacto: ASSINATURA.franky!, reacao: 'pulsa' },
  // bênção nas próprias cartas, não ataque
  oden: { forma: 'estrela', cor: '#fde68a', n: 3, tam: 0.5, giro: null, arco: 0.25, impacto: { efeito: 'brilho', cores: ['#a855f7', '#fde68a'] }, reacao: 'pulsa' },
  'baby-5': { forma: 'pedra', cor: '#94a3b8', n: 3, tam: 0.4, giro: null, arco: 0.1, impacto: ASSINATURA['baby-5']!, reacao: 'treme' },
}

/** A carta toma impulso, o projétil voa e estoura no alvo. */
export const PREPARA_MS = 250
export const VOA_MS = 450
export const IMPACTO_MS = 550
export const GOLPE_MS = PREPARA_MS + VOA_MS + IMPACTO_MS

type Ponto = { x: number; y: number }

/** O que voa do centro de uma carta ao centro da outra; `larg` é a largura da carta. */
export function trajeto(g: Golpe, de: Ponto, para: Ponto, larg: number): Particula[] {
  const [dx, dy] = [para.x - de.x, para.y - de.y]
  const dist = Math.hypot(dx, dy)
  const angulo = (Math.atan2(dy, dx) * 180) / Math.PI
  const px = (v: number) => `${v.toFixed(1)}px`
  return Array.from({ length: g.n }, (_, i): Particula => {
    /** -1 a 1: abre os projéteis em leque */
    const lado = g.n === 1 ? 0 : (i / (g.n - 1)) * 2 - 1
    if (g.forma === 'fio') {
      const alt = Math.max(2, larg * g.tam)
      const abre = lado * larg * 0.3
      // cresce a partir da carta que puxa, e volta para ela com o alvo
      const fio = (s: number) => `rotate(${angulo.toFixed(1)}deg) translate(${px((-dist / 2) * (1 - s))}, ${px(abre)}) scale(${s}, 1)`
      return {
        forma: 'fio', cor: i % 2 ? '#ffffff' : g.cor, larg: dist, alt, atraso: i * 30, ms: VOA_MS + IMPACTO_MS - i * 30,
        x: (de.x + para.x - dist) / 2, y: (de.y + para.y - alt) / 2,
        k: [
          { transform: fio(0), opacity: 1, easing: 'ease-out' }, { transform: fio(1), opacity: 1, offset: 0.42 },
          { transform: fio(1), opacity: 1, offset: 0.6 }, { transform: fio(0.75), opacity: 0 },
        ],
      }
    }
    const l = larg * g.tam
    const alt = g.forma === 'lamina' ? l * 0.12 : g.forma === 'raio' ? l * 1.8 : g.forma === 'chama' ? l * 1.3 : l
    // curva curta: nas colunas da ponta, uma larga sairia da tela
    const curva = Math.min(dist * g.arco, larg * 0.6) * lado
    const [mx, my] = dist ? [dx / 2 - (dy / dist) * curva, dy / 2 + (dx / dist) * curva] : [0, 0]
    const gira = (f: number) => (g.giro === null ? f * 540 : angulo + g.giro)
    const passo = (x: number, y: number, f: number, s: number) => `translate(${px(x)}, ${px(y)}) rotate(${gira(f).toFixed(1)}deg) scale(${s})`
    const atraso = (i / g.n) * VOA_MS * 0.4
    return {
      forma: g.forma, cor: g.cor, larg: l, alt, x: de.x - l / 2, y: de.y - alt / 2, atraso, ms: VOA_MS - atraso,
      k: [
        { transform: passo(0, 0, 0, 0.4), opacity: 1 },
        { transform: passo(mx, my, 0.5, 1.1), opacity: 1, offset: 0.5 },
        { transform: passo(dx, dy, 1, 0.9), opacity: 1 },
      ],
    }
  })
}
