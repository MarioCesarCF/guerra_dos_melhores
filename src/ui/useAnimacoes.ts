// Aplica uma `Animacao` ao DOM da mesa com a API de animação do navegador.
import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import type { Animacao, EfeitoCarta, EfeitoSaida } from './animacoes'

type Quadros = { ms: number; k: Keyframe[] }

const VIRAR: Quadros = {
  ms: 600,
  k: [
    { transform: 'perspective(600px) rotateY(0) scale(1)' },
    { transform: 'perspective(600px) rotateY(90deg) scale(1.15)', offset: 0.5 },
    { transform: 'perspective(600px) rotateY(-90deg) scale(1.15)', offset: 0.5 },
    { transform: 'perspective(600px) rotateY(0) scale(1)' },
  ],
}
/** A face antiga cobre a nova até a metade do giro. */
const COBRIR: Quadros = { ms: 600, k: [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }] }

const CARTA: Record<Exclude<EfeitoCarta, 'desliza'>, Quadros> = {
  vira: VIRAR,
  gira: {
    ms: 700,
    k: [
      { transform: 'perspective(600px) rotateY(0)', filter: 'brightness(1)' },
      { transform: 'perspective(600px) rotateY(90deg) scale(1.2)', filter: 'brightness(2.2)', offset: 0.5 },
      { transform: 'perspective(600px) rotateY(-90deg) scale(1.2)', filter: 'brightness(2.2)', offset: 0.5 },
      { transform: 'perspective(600px) rotateY(0)', filter: 'brightness(1)' },
    ],
  },
  balanca: {
    ms: 600,
    k: [0, -9, 9, -6, 6, 0].map((g) => ({ transform: `rotate(${g}deg)` })),
  },
  cresce: {
    ms: 500,
    k: [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }],
  },
  pousa: {
    ms: 400,
    k: [{ transform: 'translateY(-24px) scale(1.35)', opacity: 0 }, { transform: 'scale(0.94)', opacity: 1, offset: 0.75 }, { transform: 'scale(1)' }],
  },
}

const SAIDA: Record<EfeitoSaida, Quadros> = {
  destroi: {
    ms: 800,
    k: [
      { transform: 'translateX(0)', opacity: 1, filter: 'brightness(1)' },
      { transform: 'translateX(-5px) rotate(-3deg)', offset: 0.12 },
      { transform: 'translateX(5px) rotate(3deg)', offset: 0.24 },
      { transform: 'translateX(-5px) rotate(-3deg)', offset: 0.36 },
      { transform: 'scale(1.1)', opacity: 1, filter: 'brightness(1.8)', offset: 0.5 },
      { transform: 'scale(0.4) rotate(14deg)', opacity: 0, filter: 'brightness(0.4)' },
    ],
  },
  volta: { ms: 600, k: [{ transform: 'none', opacity: 1 }, { transform: 'translateY(var(--rumo)) scale(0.7)', opacity: 0 }] },
}

const DESCARTE: Quadros = {
  ms: 900,
  k: [
    { transform: 'translateY(-30px)', opacity: 0, filter: 'grayscale(0)' },
    { transform: 'none', opacity: 1, filter: 'grayscale(0)', offset: 0.25 },
    { transform: 'none', opacity: 1, filter: 'grayscale(1)', offset: 0.5 },
    { transform: 'translateY(60px) rotate(25deg)', opacity: 0, filter: 'grayscale(1)' },
  ],
}
const AFUNDAR: Quadros = {
  ms: 1200,
  k: [
    { transform: 'none', opacity: 1, filter: 'brightness(1)' },
    { transform: 'translateY(6px) rotate(-1.5deg)', opacity: 1, filter: 'brightness(0.5)', offset: 0.4 },
    { transform: 'translateY(70px) rotate(3deg)', opacity: 0, filter: 'brightness(0.1)' },
  ],
}
const SALTAR: Quadros = { ms: 550, k: [{ transform: 'scale(1)' }, { transform: 'scale(1.7)', offset: 0.35 }, { transform: 'scale(1)' }] }
const FLUTUAR: Quadros = {
  ms: 850,
  k: [{ transform: 'translateY(30%)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.25 }, { transform: 'translateY(-20%)', opacity: 1, offset: 0.7 }, { transform: 'translateY(-60%)', opacity: 0 }],
}

/** "Reduzir movimento": só esmaece. */
const SURGIR: Quadros = { ms: 250, k: [{ opacity: 0.2 }, { opacity: 1 }] }
const SUMIR: Quadros = { ms: 400, k: [{ opacity: 1 }, { opacity: 0 }] }

const DESLIZAR_MS = 600

const reduzido = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export function useAnimacoes(raiz: RefObject<HTMLElement | null>, anim: Animacao | undefined): void {
  /** onde cada carta e cada coluna estavam no passo anterior */
  const lugares = useRef(new Map<string, DOMRect>())

  useLayoutEffect(() => {
    const el = raiz.current
    if (!anim || !el?.animate) return
    const calmo = reduzido()
    const ativas: Animation[] = []
    const rodar = (alvo: Element | null, q: Quadros, reduzida: Quadros) => {
      if (!alvo) return
      const { ms, k } = calmo ? reduzida : q
      ativas.push(alvo.animate(k, { duration: ms, delay: anim.atraso, easing: 'ease-in-out', fill: 'backwards' }))
    }

    const antes = lugares.current
    const agora = new Map<string, DOMRect>()
    for (const c of el.querySelectorAll<HTMLElement>('[data-local]')) agora.set(`L${c.dataset.local}`, c.getBoundingClientRect())
    for (const c of el.querySelectorAll<HTMLElement>('[data-uid]')) agora.set(c.dataset.uid!, c.getBoundingClientRect())
    lugares.current = agora
    /** quanto o elemento andou desde o passo anterior */
    const andou = (chave: string | undefined) => {
      const [a, b] = [antes.get(chave ?? ''), agora.get(chave ?? '')]
      return a && b ? { x: a.left - b.left, y: a.top - b.top } : null
    }
    const deslizar = (alvo: Element, d: { x: number; y: number }) =>
      rodar(alvo, { ms: DESLIZAR_MS, k: [{ transform: `translate(${d.x}px, ${d.y}px) scale(1.1)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }] }, SURGIR)

    for (const c of el.querySelectorAll<HTMLElement>('[data-local]')) {
      const efeito = anim.locais[Number(c.dataset.local)]
      const d = andou(`L${c.dataset.local}`)
      if (efeito === 'desliza' && d) deslizar(c, d)
      if (efeito === 'vira') {
        rodar(c.querySelector('.faixa'), VIRAR, SURGIR)
        rodar(c.querySelector('.faixa .cobertura'), COBRIR, SUMIR)
      }
    }
    for (const c of el.querySelectorAll<HTMLElement>('[data-uid]')) {
      const uid = c.dataset.uid!
      const efeito = anim.cartas[uid]
      if (efeito === 'desliza') {
        const d = andou(uid)
        const coluna = c.closest<HTMLElement>('[data-local]')?.dataset.local
        // se a coluna também desliza, ela já leva a carta junto
        const dc = anim.locais[Number(coluna)] === 'desliza' ? andou(`L${coluna}`) : null
        if (d) deslizar(c, { x: d.x - (dc?.x ?? 0), y: d.y - (dc?.y ?? 0) })
        else rodar(c, CARTA.pousa, SURGIR)
      } else if (efeito) {
        rodar(c, CARTA[efeito], SURGIR)
      }
      rodar(c.querySelector('.cobertura'), efeito === 'gira' ? { ...COBRIR, ms: CARTA.gira.ms } : COBRIR, SUMIR)
      if (anim.poderes[uid]) {
        rodar(c.querySelector('.poder'), SALTAR, SURGIR)
        rodar(c.querySelector('.delta'), FLUTUAR, { ...SUMIR, ms: FLUTUAR.ms })
      }
    }
    for (const c of el.querySelectorAll<HTMLElement>('[data-saida]')) rodar(c, SAIDA[c.dataset.saida as EfeitoSaida], SUMIR)
    for (const c of el.querySelectorAll('.descartada')) rodar(c, DESCARTE, { ...SUMIR, ms: DESCARTE.ms })
    for (const c of el.querySelectorAll('.afundando')) rodar(c, AFUNDAR, SUMIR)

    return () => ativas.forEach((a) => a.cancel())
  }, [raiz, anim])
}
