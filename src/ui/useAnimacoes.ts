// Aplica uma `Animacao` ao DOM da mesa com a API de animação do navegador.
import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { DESTINO, PALCO_MS } from './animacoes'
import type { Animacao, EfeitoCarta, EfeitoPalco } from './animacoes'
import { ASSINATURA, particulas } from './assinaturas'
import type { Assinatura, Particula } from './assinaturas'
import { GOLPE, IMPACTO_MS, PREPARA_MS, VOA_MS, trajeto } from './golpes'
import type { Reacao } from './golpes'

type Area = { x: number; y: number; width: number; height: number }
type Quadros = { ms: number; k: Keyframe[]; ritmo?: string }

const VIRAR: Quadros = {
  ms: 800,
  k: [
    { transform: 'perspective(600px) rotateY(0) scale(1)' },
    { transform: 'perspective(600px) rotateY(90deg) scale(1.15)', offset: 0.5 },
    { transform: 'perspective(600px) rotateY(-90deg) scale(1.15)', offset: 0.5 },
    { transform: 'perspective(600px) rotateY(0) scale(1)' },
  ],
}
/** A face antiga cobre a nova até a metade do giro. */
const COBRIR: Quadros = { ms: 800, k: [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }] }

const CARTA: Record<Exclude<EfeitoCarta, 'desliza'>, Quadros> = {
  vira: VIRAR,
  gira: {
    ms: 950,
    k: [
      { transform: 'perspective(600px) rotateY(0)', filter: 'brightness(1)' },
      { transform: 'perspective(600px) rotateY(90deg) scale(1.2)', filter: 'brightness(2.2)', offset: 0.5 },
      { transform: 'perspective(600px) rotateY(-90deg) scale(1.2)', filter: 'brightness(2.2)', offset: 0.5 },
      { transform: 'perspective(600px) rotateY(0)', filter: 'brightness(1)' },
    ],
  },
  balanca: {
    ms: 800,
    k: [0, -9, 9, -6, 6, 0].map((g) => ({ transform: `rotate(${g}deg)` })),
  },
  cresce: {
    ms: 900,
    k: [
      { transform: 'scale(0) rotate(-20deg)', opacity: 0, filter: 'brightness(4)', zIndex: 5 },
      { transform: 'scale(1.45) rotate(4deg)', opacity: 1, filter: 'brightness(2.2)', offset: 0.45, zIndex: 5 },
      { transform: 'scale(1.35)', opacity: 1, filter: 'brightness(1)', offset: 0.7, zIndex: 5 },
      { transform: 'scale(0.94)', opacity: 1, filter: 'brightness(1)', offset: 0.9, zIndex: 5 },
      { transform: 'scale(1)', opacity: 1, filter: 'brightness(1)', zIndex: 5 },
    ],
  },
  pousa: {
    ms: 550,
    k: [{ transform: 'translateY(-24px) scale(1.35)', opacity: 0 }, { transform: 'scale(0.94)', opacity: 1, offset: 0.75 }, { transform: 'scale(1)' }],
  },
}

/** A carta que se funde com outra some no lugar. */
const FUNDIR: Quadros = { ms: 800, k: [{ transform: 'none', opacity: 1 }, { transform: 'scale(0.5)', opacity: 0, filter: 'brightness(3)' }] }

/** O que a carta grande faz enquanto está parada no centro (o voo é à parte, na carta inteira). */
const NO_CENTRO: Partial<Record<EfeitoPalco, Keyframe[]>> = {
  destroi: [
    { transform: 'none', filter: 'brightness(1)' },
    { transform: 'none', filter: 'brightness(1)', offset: 0.34 },
    { transform: 'translateX(-9px) rotate(-3deg)', offset: 0.38 },
    { transform: 'translateX(9px) rotate(3deg)', offset: 0.42 },
    { transform: 'translateX(-9px) rotate(-3deg)', offset: 0.46 },
    { transform: 'translateX(9px) rotate(3deg)', offset: 0.5 },
    { transform: 'scale(1.1)', filter: 'brightness(2.4)', offset: 0.56 },
    { transform: 'none', filter: 'brightness(0.55) grayscale(1)', offset: 0.68 },
    { transform: 'none', filter: 'brightness(0.55) grayscale(1)' },
  ],
  descarta: [
    { filter: 'grayscale(0)' }, { filter: 'grayscale(0)', offset: 0.5 }, { filter: 'grayscale(1) brightness(0.7)', offset: 0.7 }, { filter: 'grayscale(1) brightness(0.7)' },
  ],
  invoca: [
    { filter: 'brightness(1)' }, { filter: 'brightness(1)', offset: 0.24 }, { filter: 'brightness(1.8)', offset: 0.34 }, { filter: 'brightness(1)', offset: 0.5 }, { filter: 'brightness(1)' },
  ],
}
const RACHAR: Keyframe[] = [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1, offset: 0.42 }, { opacity: 1 }]
const CUSTO_NOVO: Keyframe[] = [
  { transform: 'none', opacity: 0 }, { transform: 'none', opacity: 0, offset: 0.42 }, { transform: 'scale(1.7)', opacity: 1, offset: 0.52 },
  { transform: 'none', opacity: 1, offset: 0.64 }, { transform: 'none', opacity: 1 },
]
const CUSTO_DELTA: Keyframe[] = [
  { transform: 'translateY(20%)', opacity: 0 }, { transform: 'translateY(20%)', opacity: 0, offset: 0.34 }, { transform: 'none', opacity: 1, offset: 0.44 },
  { transform: 'translateY(-15%)', opacity: 1, offset: 0.7 }, { transform: 'translateY(-60%)', opacity: 0, offset: 0.8 }, { transform: 'none', opacity: 0 },
]
/** Quando a carta chega ao centro e quando parte, na linha do tempo da cena. */
const CHEGA = 0.2
const PARTE = 0.82

const AFUNDAR: Quadros = {
  ms: 1500,
  k: [
    { transform: 'none', opacity: 1, filter: 'brightness(1)' },
    { transform: 'translateY(6px) rotate(-1.5deg)', opacity: 1, filter: 'brightness(0.5)', offset: 0.4 },
    { transform: 'translateY(70px) rotate(3deg)', opacity: 0, filter: 'brightness(0.1)' },
  ],
}
const SALTAR: Quadros = { ms: 700, k: [{ transform: 'scale(1)' }, { transform: 'scale(1.7)', offset: 0.35 }, { transform: 'scale(1)' }] }
const FLUTUAR: Quadros = {
  ms: 1050,
  k: [{ transform: 'translateY(30%)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.25 }, { transform: 'translateY(-20%)', opacity: 1, offset: 0.7 }, { transform: 'translateY(-60%)', opacity: 0 }],
}

/** "Reduzir movimento": só esmaece. */
const SURGIR: Quadros = { ms: 250, k: [{ opacity: 0.2 }, { opacity: 1 }] }
const PISCAR: Quadros = { ms: 400, k: [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }] }
const SUMIR: Quadros = { ms: 400, k: [{ opacity: 1 }, { opacity: 0 }] }

const ESCONDER: Keyframe[] = [{ opacity: 0 }, { opacity: 0 }]

const DESLIZAR_MS = 850
const TROCAR_MS = 1300
/** Os locais que ficaram esperam o removido afundar e então se juntam no centro. */
const JUNTAR_ATRASO_MS = 1350
const JUNTAR_MS = 800

/** Local virando: a carta aparece grande no centro, vira, dá tempo de ler e vai para o lugar dela. */
const CENA_MS = 3000
const CENA_VIRA_MS = 550
const cena = (k: Keyframe[], ms = CENA_MS): Quadros => ({ ms, k, ritmo: 'linear' })
const CENA_FUNDO = cena([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }])
const CENA_TEXTO = cena([{ opacity: 0 }, { opacity: 0, offset: 0.38 }, { opacity: 1, offset: 0.48 }, { opacity: 1, offset: 0.78 }, { opacity: 0, offset: 0.84 }, { opacity: 0 }])
const ESPERAR = cena([{ opacity: 1 }, { opacity: 1 }])
const ENCAIXAR: Quadros = { ms: 300, k: [{ transform: 'none' }, { transform: 'scale(1.08)' }, { transform: 'none' }] }

/** A assinatura começa quando a face da carta aparece e acaba dentro do passo. */
const ASSINATURA_MS = 800
const FACE_MS: Partial<Record<EfeitoCarta, number>> = { vira: 400, cresce: 350, gira: 475 }
const ASSINATURA_LOCAL_MS = 1500
/** "Reduzir movimento": no lugar das partículas, só um brilho na cor da carta. */
const BRILHAR: Keyframe[] = [{ opacity: 0 }, { opacity: 0.8, offset: 0.4 }, { opacity: 0 }]

/** A carta toma impulso antes de soltar o golpe. */
const IMPULSO: Quadros = {
  ms: PREPARA_MS + 200,
  k: [{ transform: 'none', zIndex: 5 }, { transform: 'scale(0.9)', zIndex: 5, offset: 0.35 }, { transform: 'scale(1.18)', zIndex: 5, offset: 0.6 }, { transform: 'none', zIndex: 5 }],
}
const REACAO: Record<Exclude<Reacao, 'puxa'>, Quadros> = {
  treme: {
    ms: 450,
    k: [
      { transform: 'none', filter: 'brightness(1)' }, { transform: 'translateX(-6px) rotate(-5deg)', filter: 'brightness(2.2)' }, { transform: 'translateX(6px) rotate(5deg)', filter: 'brightness(1.4)' },
      { transform: 'translateX(-4px) rotate(-3deg)' }, { transform: 'translateX(3px) rotate(2deg)' }, { transform: 'none', filter: 'brightness(1)' },
    ],
  },
  pulsa: { ms: 450, k: [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(1.15)', filter: 'brightness(1.6)' }, { transform: 'none', filter: 'brightness(1)' }] },
}

const reduzido = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export function useAnimacoes(raiz: RefObject<HTMLElement | null>, anim: Animacao | undefined): void {
  /** onde cada carta (uid), coluna (L) e imagem de local (F) estavam no passo anterior */
  const lugares = useRef(new Map<string, DOMRect>())

  useLayoutEffect(() => {
    const el = raiz.current
    if (!anim || !el?.animate) return
    const calmo = reduzido()
    const ativas: Animation[] = []
    const copias: HTMLElement[] = []
    const rodar = (alvo: Element | null, q: Quadros, reduzida: Quadros, delay = 0) => {
      if (!alvo) return
      const { ms, k, ritmo = 'ease-in-out' } = calmo ? reduzida : q
      ativas.push(alvo.animate(k, { duration: ms, delay, easing: ritmo, fill: 'backwards' }))
    }

    /** Solta um efeito em cima de `pai`, na área `r` (relativa a ele). `voando` são projéteis já posicionados nela. */
    const soltar = (pai: Element, r: Area, assinatura: Assinatura, delay: number, ms: number, voando?: Particula[]) => {
      const camada = document.createElement('div')
      camada.className = 'assinatura'
      camada.setAttribute('aria-hidden', 'true')
      Object.assign(camada.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` })
      const por = (forma: string, cor: string, k: Keyframe[], duration: number, atraso: number) => {
        const i = document.createElement('i')
        i.className = `p-${forma}`
        i.style.setProperty('--cor', cor)
        camada.append(i)
        // sem `fill`: antes da hora vale o CSS, que deixa a partícula invisível
        ativas.push(i.animate(k, { duration, delay: delay + atraso, easing: 'linear' }))
        return i
      }
      if (!voando) por('brilho', assinatura.cores[0], BRILHAR, ms, 0)
      if (!calmo) {
        for (const p of voando ?? particulas(assinatura, r.width, r.height, ms)) {
          const i = por(p.forma, p.cor, p.k, p.ms, p.atraso)
          Object.assign(i.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.larg}px`, height: `${p.alt}px` })
        }
      }
      pai.append(camada)
      copias.push(camada)
    }
    const assinar = (pai: Element, r: Area, cartaId: string, delay: number, ms = ASSINATURA_MS) => {
      const assinatura = ASSINATURA[cartaId]
      if (assinatura) soltar(pai, r, assinatura, delay, ms)
    }
    const daMesa = el.getBoundingClientRect()
    const naMesa = (r: DOMRect) => ({ x: r.left - daMesa.left, y: r.top - daMesa.top, width: r.width, height: r.height })

    const antes = lugares.current
    const agora = new Map<string, DOMRect>()
    for (const c of el.querySelectorAll<HTMLElement>('[data-local]')) {
      agora.set(`L${c.dataset.local}`, c.getBoundingClientRect())
      agora.set(`F${c.dataset.local}`, c.querySelector('.faixa')!.getBoundingClientRect())
    }
    for (const c of el.querySelectorAll<HTMLElement>('[data-uid]')) agora.set(c.dataset.uid!, c.getBoundingClientRect())
    lugares.current = agora
    /** quanto o elemento andou desde o passo anterior */
    const andou = (chave: string | undefined) => {
      const [a, b] = [antes.get(chave ?? ''), agora.get(chave ?? '')]
      return a && b ? { x: a.left - b.left, y: a.top - b.top } : null
    }
    const deslizar = (alvo: Element, d: { x: number; y: number }, ms = DESLIZAR_MS) =>
      rodar(alvo, { ms, k: [{ transform: `translate(${d.x}px, ${d.y}px) scale(1.1)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }] }, SURGIR)

    const removeu = Object.values(anim.locais).includes('afunda')
    for (const c of el.querySelectorAll<HTMLElement>('[data-local]')) {
      const efeito = anim.locais[Number(c.dataset.local)]
      const faixa = c.querySelector<HTMLElement>('.faixa')
      const troca = andou(`F${c.dataset.local}`)
      if (efeito === 'desliza' && faixa && troca) {
        // só o local viaja; as cartas ficam. A cópia passa por cima das outras colunas
        const r = agora.get(`F${c.dataset.local}`)!
        const copia = faixa.cloneNode(true) as HTMLElement
        copia.classList.add('viajante')
        Object.assign(copia.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` })
        document.body.append(copia)
        copias.push(copia)
        const arco = troca.x < 0 ? -14 : 14
        rodar(copia, {
          ms: TROCAR_MS,
          k: [
            { transform: `translate(${troca.x}px, ${troca.y}px)`, opacity: 1 },
            { transform: `translate(${troca.x / 2}px, ${troca.y / 2 + arco}px) scale(1.12)`, opacity: 1 },
            { transform: 'none', opacity: 1 },
          ],
        }, { ms: TROCAR_MS, k: [{ opacity: 0 }, { opacity: 1 }] })
        rodar(faixa, { ms: TROCAR_MS, k: ESCONDER }, { ms: TROCAR_MS, k: ESCONDER })
      }
      const junta = andou(`L${c.dataset.local}`)
      if (removeu && junta && junta.x) {
        rodar(c, { ms: JUNTAR_MS, k: [{ transform: `translateX(${junta.x}px)` }, { transform: 'none' }] }, SURGIR, JUNTAR_ATRASO_MS)
      }
      const cobertura = c.querySelector('.faixa .cobertura')
      if (efeito === 'muda') {
        rodar(faixa, VIRAR, SURGIR)
        rodar(cobertura, COBRIR, SUMIR)
        assinar(el, naMesa(agora.get(`F${c.dataset.local}`)!), c.dataset.cartaLocal!, 400)
      }
      const palco = el.querySelector(`[data-cena="${c.dataset.local}"]`)
      const carta = palco?.querySelector('.cena-carta')
      if (efeito === 'vira' && faixa && palco && carta) {
        const [de, para] = [carta.getBoundingClientRect(), faixa.getBoundingClientRect()]
        const x = para.left + para.width / 2 - de.left - de.width / 2
        const y = para.top + para.height / 2 - de.top - de.height / 2
        rodar(palco.querySelector('.cena-fundo'), CENA_FUNDO, CENA_FUNDO)
        rodar(palco.querySelector('.cena-texto'), CENA_TEXTO, CENA_TEXTO)
        rodar(carta, cena([
          { transform: 'translateY(24px) scale(0.5)', opacity: 0, easing: 'ease-out' },
          { transform: 'none', opacity: 1, offset: 0.12 },
          { transform: 'none', opacity: 1, offset: 0.84, easing: 'ease-in' },
          { transform: `translate(${x}px, ${y}px) scale(${para.width / de.width})`, opacity: 1 },
        ]), CENA_FUNDO)
        rodar(palco.querySelector('.cena-giro'), VIRAR, SURGIR, CENA_VIRA_MS)
        rodar(palco.querySelector('.cobertura'), COBRIR, SUMIR, CENA_VIRA_MS)
        rodar(cobertura, ESPERAR, ESPERAR)
        assinar(carta, { x: 0, y: 0, width: de.width, height: de.height }, c.dataset.cartaLocal!, CENA_VIRA_MS + 400, ASSINATURA_LOCAL_MS)
        rodar(faixa, ENCAIXAR, SURGIR, CENA_MS - 50)
      }
    }
    for (const c of el.querySelectorAll<HTMLElement>('[data-uid]')) {
      const uid = c.dataset.uid!
      const efeito = anim.cartas[uid]
      if (efeito === 'desliza') {
        const d = andou(uid)
        if (d) deslizar(c, d)
        else rodar(c, CARTA.pousa, SURGIR)
      } else if (efeito) {
        rodar(c, CARTA[efeito], SURGIR, anim.atrasos[uid])
      }
      rodar(c.querySelector('.cobertura'), efeito === 'gira' ? { ...COBRIR, ms: CARTA.gira.ms } : COBRIR, SUMIR)
      if (anim.poderes[uid]) {
        rodar(c.querySelector('.poder'), SALTAR, SURGIR)
        rodar(c.querySelector('.delta'), FLUTUAR, { ...SUMIR, ms: FLUTUAR.ms })
      }
    }
    for (const c of el.querySelectorAll('[data-saida]')) rodar(c, FUNDIR, SUMIR)

    const maior = Math.max(0, ...anim.palco.map((p) => PALCO_MS[p.efeito]))
    if (maior > 0) {
      const fundo = { ...CENA_FUNDO, ms: maior }
      for (const c of el.querySelectorAll('.palco-fundo, .pilha')) rodar(c, fundo, fundo)
    }
    for (const p of anim.palco) {
      const carta = el.querySelector(`[data-palco="${p.uid}"]`)
      if (!carta) continue
      const ms = PALCO_MS[p.efeito]
      const aqui = carta.getBoundingClientRect()
      const pilha = (zona: string | null) => (zona ? el.querySelector(`[data-pilha="${p.dono}-${zona}"]`)?.getBoundingClientRect() : undefined)
      /** leva a carta grande para cima de `r`: na mesa, do tamanho da vaga; nas pilhas, pequena */
      const ate = (r: DOMRect | undefined, naMesa: boolean): Keyframe => {
        if (!r) return { transform: 'scale(0.3)', opacity: 0 }
        const x = r.left + r.width / 2 - aqui.left - aqui.width / 2
        const y = r.top + r.height / 2 - aqui.top - aqui.height / 2
        return { transform: `translate(${x}px, ${y}px) scale(${naMesa ? r.width / aqui.width : 0.15})`, opacity: naMesa ? 1 : 0.4 }
      }
      const vaga = agora.get(p.uid)
      const destino = DESTINO[p.efeito]
      const linha = (k: Keyframe[]): Quadros => ({ ms, k, ritmo: 'linear' })
      const parada = linha([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }])
      rodar(carta, linha([
        { ...(p.de === 'campo' ? ate(antes.get(p.uid), true) : ate(pilha(p.de), false)), easing: 'ease-out' },
        { transform: 'none', opacity: 1, offset: CHEGA },
        { transform: 'none', opacity: 1, offset: PARTE, easing: 'ease-in' },
        destino ? ate(pilha(destino), false) : ate(vaga, true),
      ]), parada)
      const corpo = NO_CENTRO[p.efeito]
      if (corpo) rodar(carta.querySelector('.palco-corpo'), linha(corpo), linha([{ opacity: 1 }, { opacity: 1 }]))
      for (const [alvo, k] of [['.rachadura', RACHAR], ['.custo-novo', CUSTO_NOVO], ['.custo-delta', CUSTO_DELTA]] as const) {
        rodar(carta.querySelector(alvo), linha(k), parada)
      }
      // a carta de verdade só aparece na vaga quando a grande chega lá
      if (!destino) rodar(el.querySelector(`[data-uid="${p.uid}"]`), linha(ESCONDER), linha(ESCONDER))
    }
    for (const { uid, cartaId } of anim.assinaturas) {
      const grande = el.querySelector<HTMLElement>(`[data-palco="${uid}"]`)
      const r = agora.get(uid)
      const efeito = anim.cartas[uid]
      if (grande) {
        // `offset*` ignora o voo da carta, que já começou
        assinar(grande, { x: 0, y: 0, width: grande.offsetWidth, height: grande.offsetHeight }, cartaId, PALCO_MS.invoca * CHEGA)
      } else if (r && efeito) assinar(el, naMesa(r), cartaId, (FACE_MS[efeito] ?? 0) + (anim.atrasos[uid] ?? 0))
    }
    for (const { de, carta, alvos } of anim.golpes) {
      const golpe = GOLPE[carta]!
      const origem = agora.get(de)
      if (!origem) continue
      const daCarta = (uid: string) => el.querySelector(`[data-uid="${uid}"]`)
      const centro = (r: Area) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 })
      const o = centro(naMesa(origem))
      rodar(daCarta(de), IMPULSO, PISCAR)
      for (const uid of alvos) {
        const r = agora.get(uid)
        if (!r) continue
        const area = naMesa(r)
        const a = centro(area)
        soltar(el, { x: 0, y: 0, width: daMesa.width, height: daMesa.height }, golpe.impacto, PREPARA_MS, VOA_MS, trajeto(golpe, o, a, origem.width))
        soltar(el, area, golpe.impacto, PREPARA_MS + VOA_MS, IMPACTO_MS)
        const puxao = { x: (o.x - a.x) * 0.15, y: (o.y - a.y) * 0.15 }
        const reacao: Quadros = golpe.reacao === 'puxa'
          ? { ms: IMPACTO_MS, k: [{ transform: 'none', zIndex: 5 }, { transform: `translate(${puxao.x}px, ${puxao.y}px) rotate(4deg)`, zIndex: 5 }] }
          : REACAO[golpe.reacao]
        rodar(daCarta(uid), reacao, PISCAR, PREPARA_MS + VOA_MS)
      }
    }
    for (const c of el.querySelectorAll('.afundando')) rodar(c, AFUNDAR, SUMIR)

    return () => {
      ativas.forEach((a) => a.cancel())
      copias.forEach((c) => c.remove())
    }
  }, [raiz, anim])
}
