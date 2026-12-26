// A assinatura de cada carta e local: o efeito que solta ao aparecer. Puro: sem React nem DOM.
// Para trocar o efeito ou a cor de uma carta, mude só a linha dela em ASSINATURA.

type Forma =
  | 'chama' | 'bola' | 'nuvem' | 'bolha' | 'cristal' | 'petala' | 'folha' | 'risco' | 'raio' | 'lamina' | 'estrela'
  | 'anel' | 'feixe' | 'fio' | 'nota' | 'coracao' | 'papel' | 'gota' | 'pedra' | 'impacto'
type Movimento = 'sobe' | 'cai' | 'explode' | 'cruza' | 'corta' | 'pulsa' | 'pisca' | 'irradia' | 'suga' | 'desce' | 'bate'

/** `n` partículas do tamanho `tam` (fração da largura da carta). `anel`: também solta uma onda de choque. */
type Receita = { forma: Forma; mov: Movimento; n: number; tam: number; anel?: boolean }

export const EFEITOS = {
  fogo: { forma: 'chama', mov: 'sobe', n: 16, tam: 0.3 },
  fumaca: { forma: 'nuvem', mov: 'sobe', n: 10, tam: 0.6 },
  bolhas: { forma: 'bolha', mov: 'sobe', n: 14, tam: 0.18 },
  musica: { forma: 'nota', mov: 'sobe', n: 8, tam: 0.34 },
  coracoes: { forma: 'coracao', mov: 'sobe', n: 9, tam: 0.32 },
  neve: { forma: 'bola', mov: 'cai', n: 18, tam: 0.1 },
  petalas: { forma: 'petala', mov: 'cai', n: 14, tam: 0.17 },
  folhas: { forma: 'folha', mov: 'cai', n: 13, tam: 0.22 },
  pedras: { forma: 'pedra', mov: 'cai', n: 11, tam: 0.22 },
  gelo: { forma: 'cristal', mov: 'explode', n: 13, tam: 0.26, anel: true },
  brilho: { forma: 'estrela', mov: 'explode', n: 13, tam: 0.24 },
  explosao: { forma: 'chama', mov: 'explode', n: 14, tam: 0.36, anel: true },
  agua: { forma: 'gota', mov: 'explode', n: 16, tam: 0.18, anel: true },
  confete: { forma: 'papel', mov: 'explode', n: 18, tam: 0.13 },
  areia: { forma: 'bola', mov: 'cruza', n: 26, tam: 0.08 },
  vento: { forma: 'risco', mov: 'cruza', n: 10, tam: 0.7 },
  corte: { forma: 'lamina', mov: 'corta', n: 3, tam: 1.7 },
  onda: { forma: 'anel', mov: 'pulsa', n: 3, tam: 1.9 },
  raio: { forma: 'raio', mov: 'pisca', n: 6, tam: 0.42 },
  luz: { forma: 'feixe', mov: 'irradia', n: 12, tam: 1.1 },
  trevas: { forma: 'nuvem', mov: 'suga', n: 14, tam: 0.42 },
  fios: { forma: 'fio', mov: 'desce', n: 9, tam: 0.035 },
  pancada: { forma: 'impacto', mov: 'bate', n: 1, tam: 1.7, anel: true },
} satisfies Record<string, Receita>

export type NomeEfeito = keyof typeof EFEITOS
/** `forca` multiplica a quantidade de partículas. */
export type Assinatura = { efeito: NomeEfeito; cores: [string, string]; forca?: number }

const a = (efeito: NomeEfeito, cor1: string, cor2: string, forca?: number): Assinatura => ({ efeito, cores: [cor1, cor2], forca })

export const ASSINATURA: Record<string, Assinatura> = {
  // personagens
  luffy: a('pancada', '#ef4444', '#fde047'),
  sanji: a('fogo', '#fbbf24', '#fef9c3'),
  'boa-hancock': a('coracoes', '#ec4899', '#fbcfe8'),
  nami: a('raio', '#fde047', '#f97316'),
  franky: a('luz', '#22d3ee', '#f0f9ff'),
  zoro: a('corte', '#4ade80', '#f0fdf4'),
  brook: a('musica', '#a78bfa', '#ffffff'),
  usopp: a('folhas', '#65a30d', '#bef264'),
  robin: a('petalas', '#f472b6', '#c084fc'),
  'rob-lucci': a('corte', '#facc15', '#fefce8', 1.4),
  fujitora: a('pedras', '#8b5cf6', '#4c1d95'),
  smoker: a('fumaca', '#e5e7eb', '#9ca3af'),
  akainu: a('explosao', '#dc2626', '#fb923c', 1.3),
  jinbe: a('agua', '#2563eb', '#93c5fd'),
  bartolomeo: a('onda', '#34d399', '#d1fae5'),
  yamato: a('gelo', '#e0f2fe', '#60a5fa'),
  chopper: a('petalas', '#fbcfe8', '#fff1f2'),
  sunny: a('luz', '#fbbf24', '#fff7ed'),
  ace: a('fogo', '#f97316', '#fde047', 1.4),
  crocodile: a('areia', '#d6a75c', '#f5deb3'),
  law: a('onda', '#38bdf8', '#e0f2fe'),
  'big-mom': a('confete', '#f472b6', '#fde047'),
  kuma: a('onda', '#f9a8d4', '#fff1f2'),
  kizaru: a('luz', '#fde047', '#ffffff', 1.4),
  caesar: a('fumaca', '#a855f7', '#e9d5ff'),
  arlong: a('agua', '#0e7490', '#67e8f9'),
  shanks: a('onda', '#b91c1c', '#fecaca'),
  teach: a('trevas', '#581c87', '#a78bfa', 1.3),
  kaido: a('raio', '#60a5fa', '#c4b5fd', 1.4),
  kid: a('raio', '#ef4444', '#f0abfc'),
  roger: a('brilho', '#facc15', '#fffbeb', 1.4),
  dragon: a('vento', '#86efac', '#f0fdf4', 1.3),
  aokiji: a('gelo', '#7dd3fc', '#f0f9ff', 1.3),
  newgate: a('pancada', '#e0f2fe', '#ffffff'),
  doflamingo: a('fios', '#f9a8d4', '#ffffff'),
  marco: a('fogo', '#38bdf8', '#fde047'),
  'bon-clay': a('petalas', '#fb7185', '#ffffff'),
  ryokugyu: a('folhas', '#16a34a', '#86efac', 1.4),
  enel: a('raio', '#fef08a', '#ffffff', 1.4),
  garp: a('pancada', '#1d4ed8', '#e5e7eb'),
  sabo: a('fogo', '#ea580c', '#fecaca'),
  mihawk: a('corte', '#22c55e', '#052e16', 0.4),
  buggy: a('confete', '#ef4444', '#3b82f6'),
  alvida: a('bolhas', '#f9a8d4', '#fdf2f8'),
  rayleigh: a('onda', '#eab308', '#fef9c3'),
  foxy: a('luz', '#c084fc', '#fae8ff'),
  oden: a('corte', '#a855f7', '#fde68a', 0.7),
  koby: a('vento', '#f9a8d4', '#ffffff'),
  crocus: a('petalas', '#fbbf24', '#fef3c7'),
  shiryu: a('neve', '#94a3b8', '#e2e8f0', 1.3),
  blueno: a('vento', '#94a3b8', '#e2e8f0'),
  'baby-5': a('explosao', '#64748b', '#fca5a5'),
  sugar: a('confete', '#a3e635', '#c084fc'),
  pudding: a('coracoes', '#92400e', '#fbcfe8'),
  jozu: a('gelo', '#ffffff', '#a5f3fc'),
  wapol: a('pancada', '#a8a29e', '#facc15'),
  oars: a('pedras', '#b45309', '#fca5a5', 1.3),
  'jaguar-d-saul': a('neve', '#bfdbfe', '#ffffff'),
  cracker: a('confete', '#d97706', '#fef3c7'),
  vivi: a('areia', '#fcd34d', '#7dd3fc'),
  shirahoshi: a('bolhas', '#fda4af', '#ffffff', 1.2),
  rebeca: a('corte', '#fb7185', '#fff1f2'),
  hina: a('fios', '#1f2937', '#f9a8d4'),
  carrot: a('raio', '#ffffff', '#fdba74'),
  mansherry: a('brilho', '#86efac', '#fef9c3'),
  shu: a('fumaca', '#b45309', '#fcd34d'),
  sentomaru: a('pancada', '#dc2626', '#fef3c7'),
  sengoku: a('luz', '#f59e0b', '#fef3c7'),
  ivankov: a('brilho', '#c026d3', '#f5d0fe'),
  katakuri: a('onda', '#be123c', '#fbcfe8'),
  vegapunk: a('brilho', '#22d3ee', '#f0abfc'),
  moria: a('trevas', '#1e1b4b', '#818cf8'),
  cavendish: a('petalas', '#e11d48', '#fecdd3'),
  magellan: a('bolhas', '#9333ea', '#d946ef', 1.3),
  // tokens
  'rumble-ball': a('brilho', '#facc15', '#fb7185'),
  'monster-point': a('pancada', '#92400e', '#fbcfe8'),
  'one-piece': a('brilho', '#f59e0b', '#ffffff', 1.4),
  areia: a('areia', '#b98a4a', '#e7c98f'),
  'homem-peixe': a('bolhas', '#38bdf8', '#e0f2fe'),
  'pirata-bestial': a('trevas', '#7f1d1d', '#f87171'),
  'mini-buggy': a('confete', '#f87171', '#fde047'),
  boneco: a('confete', '#c084fc', '#fdba74'),
  gigante: a('pedras', '#78716c', '#d6d3d1'),
  'rei-dos-mares': a('agua', '#0d9488', '#99f6e4', 1.3),
  pacifista: a('luz', '#f87171', '#fff1f2'),
  'soldado-biscoito': a('pedras', '#d97706', '#fcd34d'),
  // locais
  wano: a('petalas', '#f9a8d4', '#fff1f2', 1.3),
  'thriller-bark': a('fumaca', '#6b21a8', '#94a3b8'),
  'arlong-park': a('agua', '#0284c7', '#e0f2fe'),
  'enies-lobby': a('luz', '#fef08a', '#fffbeb'),
  marineford: a('neve', '#f0f9ff', '#93c5fd'),
  skypiea: a('fumaca', '#ffffff', '#fef9c3'),
  'impel-down': a('fogo', '#b91c1c', '#f97316'),
  baratie: a('bolhas', '#fde68a', '#ffffff'),
  loguetown: a('raio', '#e0f2fe', '#60a5fa'),
  onigashima: a('fogo', '#7c3aed', '#f0abfc'),
  'laugh-tale': a('brilho', '#fde047', '#fb923c'),
  'calm-belt': a('onda', '#1e40af', '#7dd3fc'),
  dressrosa: a('petalas', '#dc2626', '#fbbf24', 1.3),
  'ilha-dos-homens-peixe': a('bolhas', '#22d3ee', '#f0abfc', 1.3),
  'punk-hazard': a('explosao', '#f97316', '#7dd3fc'),
  alabasta: a('areia', '#fbbf24', '#fde68a'),
  'little-garden': a('folhas', '#15803d', '#fde047'),
  coliseu: a('corte', '#fbbf24', '#ffffff'),
  'amazon-lily': a('coracoes', '#f43f5e', '#fda4af'),
  zou: a('vento', '#a7f3d0', '#fef3c7'),
  ruinas: a('pedras', '#57534e', '#a8a29e', 1.3),
}

export type Particula = {
  forma: Forma
  /** canto e tamanho, em px, a partir do canto da carta */
  x: number
  y: number
  larg: number
  alt: number
  cor: string
  k: Keyframe[]
  /** em ms; atraso + ms nunca passa da duração pedida */
  atraso: number
  ms: number
}

const PROPORCAO: Partial<Record<Forma, number>> = { risco: 0.05, lamina: 0.06, feixe: 0.08, raio: 1.8, cristal: 1.7, folha: 0.6, petala: 1.3, papel: 1.5, gota: 1.3, chama: 1.3 }

/** Números entre 0 e 1 bem espalhados (sem amontoar) e sempre iguais: a carta tem sempre a mesma cara. */
const PASSOS = [0.8192, 0.671, 0.5497]
const espalhar = (i: number, canal: 0 | 1 | 2) => (0.5 + (i + 1) * PASSOS[canal]!) % 1
/** Acima disto (em px) a área é a de um local: mais partículas, em vez de partículas gigantes. */
const BASE_MAXIMA = 130

/** Só `transform` e `opacity`, que o celular anima sem redesenhar a tela. */
export function particulas({ efeito, cores, forca = 1 }: Assinatura, larg: number, alt: number, duracao: number): Particula[] {
  const { forma, mov, n, tam, anel }: Receita = EFEITOS[efeito]
  const base = Math.min(larg, alt)
  const espalha = ['sobe', 'cai', 'cruza'].includes(mov)
  const total = Math.max(1, Math.round(n * forca * (espalha && base > BASE_MAXIMA ? 1.6 : 1)))
  const px = (v: number) => `${v.toFixed(1)}px`
  const lista = Array.from({ length: total }, (_, i): Particula => {
    const [r1, r2, r3] = [espalhar(i, 0), espalhar(i, 1), espalhar(i, 2)]
    const alongada = forma === 'risco' || forma === 'lamina' || forma === 'feixe' || forma === 'anel' || forma === 'impacto'
    const l = alongada ? base * tam : Math.min(base, BASE_MAXIMA) * tam * (0.65 + r3 * 0.7)
    const h = forma === 'fio' ? alt * 1.3 : l * (PROPORCAO[forma] ?? 1)
    /** centro da partícula, em fração da carta */
    const em = (fx: number, fy: number) => ({ x: fx * larg - l / 2, y: fy * alt - h / 2 })
    const p = (pos: { x: number; y: number }, k: Keyframe[], atraso: number, ms = duracao - atraso): Particula =>
      ({ forma, ...pos, larg: l, alt: h, cor: cores[i % 2]!, k, atraso, ms })
    const angulo = (i / total) * 360 + r1 * 20
    const cedo = r2 * duracao * 0.4
    switch (mov) {
      case 'sobe': {
        const vai = (r3 - 0.5) * larg * 0.3
        return p(em(r1 * 1.1 - 0.05, 0.95), [
          { transform: 'scale(0.4)', opacity: 0 },
          { transform: `translate(${px(vai)}, ${px(-alt * 0.4)}) scale(1.1)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${px(-vai)}, ${px(-alt * (0.9 + r2 * 0.4))}) scale(0.5)`, opacity: 0 },
        ], cedo)
      }
      case 'cai': {
        const vai = (r3 - 0.5) * larg * 0.6
        const giro = (r1 - 0.5) * 540
        return p(em(r1 * 1.3 - 0.15, -0.1), [
          { transform: 'rotate(0deg)', opacity: 0 },
          { transform: `translate(${px(vai * 0.3)}, ${px(alt * 0.25)}) rotate(${giro * 0.3}deg)`, opacity: 1, offset: 0.25 },
          { transform: `translate(${px(vai)}, ${px(alt * 0.95)}) rotate(${giro}deg)`, opacity: 1, offset: 0.8 },
          { transform: `translate(${px(vai)}, ${px(alt * 1.2)}) rotate(${giro}deg)`, opacity: 0 },
        ], cedo)
      }
      case 'explode': {
        const longe = base * (0.65 + r2 * 0.5)
        const para = (d: number, s: number) => `rotate(${angulo}deg) translateY(${px(-d)}) scale(${s})`
        return p(em(0.5, 0.5), [
          { transform: para(0, 0.3), opacity: 1, easing: 'ease-out' },
          { transform: para(longe * 0.85, 1.2), opacity: 1, offset: 0.55 },
          { transform: para(longe, 0.4), opacity: 0 },
        ], r3 * duracao * 0.12)
      }
      case 'cruza': {
        const onda = (r3 - 0.5) * alt * 0.35
        return p(em(-0.3, r1), [
          { transform: 'none', opacity: 0 },
          { transform: `translate(${px(larg * 0.5)}, ${px(onda)})`, opacity: 1, offset: 0.3 },
          { transform: `translate(${px(larg * 1.1)}, ${px(-onda)})`, opacity: 1, offset: 0.7 },
          { transform: `translate(${px(larg * 1.6)}, 0px)`, opacity: 0 },
        ], cedo)
      }
      case 'corta': {
        const giro = `rotate(${[-45, 40, -12, 70][i % 4]}deg)`
        const atraso = (i / total) * duracao * 0.45
        return p(em(0.5, 0.5), [
          { transform: `${giro} scale(0, 1)`, opacity: 1, easing: 'ease-out' },
          { transform: `${giro} scale(1, 1.6)`, opacity: 1, offset: 0.3 },
          { transform: `${giro} scale(1.05, 1)`, opacity: 1, offset: 0.55 },
          { transform: `${giro} scale(1.1, 0)`, opacity: 0 },
        ], atraso, duracao * 0.55)
      }
      case 'pulsa':
        return p(em(0.5, 0.5), [{ transform: 'scale(0.15)', opacity: 1, easing: 'ease-out' }, { transform: 'scale(1)', opacity: 0 }], (i / total) * duracao * 0.45, duracao * 0.55)
      case 'pisca': {
        const giro = `rotate(${(r3 - 0.5) * 60}deg)`
        return p(em(0.05 + r1 * 0.9, 0.1 + r2 * 0.7), [
          { transform: `${giro} scale(0.6)`, opacity: 0 }, { transform: `${giro} scale(1.2)`, opacity: 1, offset: 0.15 },
          { transform: `${giro} scale(1)`, opacity: 0.2, offset: 0.35 }, { transform: `${giro} scale(1.1)`, opacity: 1, offset: 0.5 }, { transform: giro, opacity: 0 },
        ], (i / total) * duracao * 0.45, duracao * 0.55)
      }
      case 'irradia': {
        const raio = (s: number, g: number) => `rotate(${angulo + g}deg) translateX(${px(l * 0.5)}) scale(${s}, 1)`
        return p(em(0.5, 0.5), [{ transform: raio(0.1, 0), opacity: 0 }, { transform: raio(1, 12), opacity: 1, offset: 0.4 }, { transform: raio(1.15, 30), opacity: 0 }], 0)
      }
      case 'suga': {
        const de = (d: number, g: number, s: number) => `rotate(${angulo + g}deg) translateX(${px(base * d)}) scale(${s})`
        return p(em(0.5, 0.5), [
          { transform: de(1, 0, 0.6), opacity: 0 }, { transform: de(0.7, 90, 1.1), opacity: 1, offset: 0.35 }, { transform: de(0, 260, 0.2), opacity: 0.9 },
        ], cedo * 0.6)
      }
      case 'desce': {
        const giro = `rotate(${(r3 - 0.5) * 30}deg)`
        return p(em((i + 0.5) / total, 0.5), [
          { transform: `translateY(${px(-alt * 1.2)}) ${giro}`, opacity: 0, easing: 'ease-out' }, { transform: giro, opacity: 1, offset: 0.35 },
          { transform: giro, opacity: 1, offset: 0.7 }, { transform: `translateY(${px(-alt * 0.8)}) ${giro}`, opacity: 0 },
        ], (i / total) * duracao * 0.25)
      }
      case 'bate':
        return p(em(0.5, 0.5), [
          { transform: 'scale(0.1) rotate(-20deg)', opacity: 1, easing: 'ease-out' }, { transform: 'scale(1.1) rotate(4deg)', opacity: 1, offset: 0.25 },
          { transform: 'scale(0.95)', opacity: 0.9, offset: 0.55 }, { transform: 'scale(1.2)', opacity: 0 },
        ], 0, duracao * 0.8)
    }
  })
  if (anel) {
    const d = base * 1.9
    lista.push({
      forma: 'anel', x: (larg - d) / 2, y: (alt - d) / 2, larg: d, alt: d, cor: cores[1], atraso: 0, ms: duracao * 0.7,
      k: [{ transform: 'scale(0.15)', opacity: 1, easing: 'ease-out' }, { transform: 'scale(1)', opacity: 0 }],
    })
  }
  return lista
}
