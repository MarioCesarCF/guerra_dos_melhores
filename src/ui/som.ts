// Efeitos sonoros e música gerados na hora (Web Audio): sem arquivos, funcionam sem internet.
// Sem suporte a áudio, tudo aqui vira "não faz nada" e o jogo segue.
import { MUSICAS, partitura } from './musicas'
import type { Nota } from './musicas'

/** Uma camada do efeito: tom (com `onda`) ou ruído filtrado. As frequências deslizam de `de` para `para`. */
type Camada = { onda?: OscillatorType; de: number; para?: number; dur: number; vol: number; em?: number }

const notas = (freqs: number[], passo: number, dur: number, onda: OscillatorType, vol: number): Camada[] =>
  freqs.map((de, k) => ({ onda, de, dur: k === freqs.length - 1 ? dur * 2.5 : dur, vol, em: k * passo }))

export const SONS = {
  virar: [{ de: 1200, para: 4500, dur: 0.14, vol: 0.5 }, { onda: 'triangle', de: 500, para: 800, dur: 0.1, vol: 0.25, em: 0.12 }],
  abafado: [{ onda: 'sine', de: 170, para: 90, dur: 0.22, vol: 0.6 }, { de: 350, dur: 0.12, vol: 0.4 }],
  tambor: [0, 0.13, 0.26].flatMap((em): Camada[] => [
    { onda: 'sine', de: 150, para: 60, dur: 0.24, vol: 0.7, em }, { de: 900, para: 250, dur: 0.07, vol: 0.25, em },
  ]),
  vento: [{ de: 400, para: 2200, dur: 0.25, vol: 0.45 }, { de: 2200, para: 500, dur: 0.3, vol: 0.4, em: 0.22 }],
  impacto: [{ onda: 'sine', de: 190, para: 40, dur: 0.4, vol: 0.9 }, { de: 3000, para: 200, dur: 0.35, vol: 0.7 }],
  caindo: [{ onda: 'triangle', de: 620, para: 170, dur: 0.35, vol: 0.4 }, { de: 900, para: 400, dur: 0.1, vol: 0.4, em: 0.34 }],
  estalo: [{ onda: 'sine', de: 280, para: 950, dur: 0.11, vol: 0.6 }, { de: 3000, dur: 0.03, vol: 0.3, em: 0.08 }],
  sobe: notas([523, 659, 784], 0.07, 0.12, 'triangle', 0.4),
  desce: notas([330, 262, 196], 0.08, 0.13, 'triangle', 0.5),
  brilho: notas([1047, 1319, 1568, 2093, 2637], 0.055, 0.16, 'sine', 0.25),
  grave: [{ onda: 'sine', de: 110, para: 28, dur: 1, vol: 0.9 }, { de: 700, para: 80, dur: 0.9, vol: 0.7 }],
  sino: [{ onda: 'sine', de: 880, dur: 1, vol: 0.35 }, { onda: 'sine', de: 2430, dur: 0.6, vol: 0.12 }],
  pousar: [{ onda: 'sine', de: 220, para: 110, dur: 0.12, vol: 0.5 }, { de: 1600, para: 500, dur: 0.06, vol: 0.35 }],
  aviso: notas([659, 880], 0.14, 0.16, 'sine', 0.4),
  vitoria: notas([523, 523, 523, 698, 880, 784, 1047], 0.15, 0.22, 'triangle', 0.5),
  derrota: notas([392, 370, 349, 262], 0.28, 0.32, 'triangle', 0.45),
  empate: notas([440, 523, 440], 0.2, 0.25, 'triangle', 0.4),
} satisfies Record<string, Camada[]>

export type NomeSom = keyof typeof SONS

// ---------- preferências ----------

export type Preferencias = { efeitos: boolean; musica: boolean }
const CHAVE = 'gdm.som'

export function lerPreferencias(): Preferencias {
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Preferencias> | null
    return { efeitos: p?.efeitos !== false, musica: p?.musica !== false }
  } catch {
    return { efeitos: true, musica: true }
  }
}

let prefs = lerPreferencias()
const ouvintes = new Set<() => void>()

export const preferencias = () => prefs
export function assinar(f: () => void): () => void {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}

export function alternar(qual: keyof Preferencias): void {
  prefs = { ...prefs, [qual]: !prefs[qual] }
  try {
    localStorage.setItem(CHAVE, JSON.stringify(prefs))
  } catch {
    /* sem espaço ou modo privado: vale até fechar */
  }
  if (!prefs.efeitos) calar()
  if (prefs.musica) liberar()
  else pararMusica()
  ouvintes.forEach((f) => f())
}

// ---------- saída de áudio ----------

type Mesa = { ctx: AudioContext; saida: AudioNode; efeitos: GainNode; musica: GainNode; ruido: AudioBuffer; sanfona: PeriodicWave }
let mesa: Mesa | null = null

const VOLUME_EFEITOS = 0.5
const VOLUME_MUSICA = 0.16

const ganho = (ctx: BaseAudioContext, valor: number, destino: AudioNode): GainNode => {
  const g = ctx.createGain()
  g.gain.value = valor
  g.connect(destino)
  return g
}

/** Timbre da melodia: harmônicos de palheta, como uma sanfona. */
export const criarSanfona = (ctx: BaseAudioContext) =>
  ctx.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, 0.55, 0.4, 0.22, 0.14, 0.08, 0.05]))

function abrir(): Mesa | null {
  if (mesa) return mesa
  try {
    const ctx = new AudioContext()
    const limitador = ctx.createDynamicsCompressor()
    limitador.connect(ctx.destination)
    const ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const dados = ruido.getChannelData(0)
    for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1
    mesa = {
      ctx, saida: limitador, ruido, sanfona: criarSanfona(ctx),
      efeitos: ganho(ctx, VOLUME_EFEITOS, limitador), musica: ganho(ctx, VOLUME_MUSICA, limitador),
    }
  } catch {
    return null
  }
  return mesa
}

/** Chamar a cada toque na tela: o celular só deixa o áudio começar (ou voltar) a partir de um toque. */
export function liberar(): void {
  if (!prefs.efeitos && !prefs.musica) return
  const m = abrir()
  if (!m) return
  if (m.ctx.state !== 'running') m.ctx.resume().catch(() => {})
  if (prefs.musica) comecarMusica(m)
}

/** App em segundo plano fica em silêncio. */
export function aoMudarVisibilidade(): void {
  if (!mesa) return
  if (document.hidden) mesa.ctx.suspend().catch(() => {})
  else mesa.ctx.resume().catch(() => {})
}

// ---------- efeitos ----------

export function tocar(som: NomeSom, em = 0): void {
  // antes do primeiro toque o som ficaria na fila e sairia atrasado
  if (!prefs.efeitos || !mesa || mesa.ctx.state !== 'running') return
  const { ctx, efeitos, ruido } = mesa
  for (const c of SONS[som] as Camada[]) {
    const t = ctx.currentTime + em + (c.em ?? 0)
    const g = ganho(ctx, 0, efeitos)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(c.vol, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + c.dur)
    let fonte: AudioScheduledSourceNode
    let altura: AudioParam
    if (c.onda) {
      const o = ctx.createOscillator()
      o.type = c.onda
      o.connect(g)
      ;[fonte, altura] = [o, o.frequency]
    } else {
      const r = ctx.createBufferSource()
      r.buffer = ruido
      r.loop = true
      const filtro = ctx.createBiquadFilter()
      filtro.type = 'bandpass'
      r.connect(filtro).connect(g)
      ;[fonte, altura] = [r, filtro.frequency]
    }
    altura.setValueAtTime(c.de, t)
    altura.exponentialRampToValueAtTime(c.para ?? c.de, t + c.dur)
    fonte.start(t)
    fonte.stop(t + c.dur + 0.02)
    fonte.onended = () => g.disconnect()
  }
}

/** Corta os efeitos em andamento e os agendados. */
export function calar(): void {
  if (!mesa) return
  mesa.efeitos.disconnect()
  mesa.efeitos = ganho(mesa.ctx, VOLUME_EFEITOS, mesa.saida)
}

/** Só alguns celulares vibram; o iPhone não oferece isso na web. */
export function vibrar(padrao: number | number[]): void {
  try {
    navigator.vibrate?.(padrao)
  } catch {
    /* ignora */
  }
}

// ---------- música ----------

const ADIANTE_S = 1.5
const VOLTAS = 2
const PAUSA_S = 2

type Toca = { timer: number; fila: number[]; notas: Nota[]; duracao: number; inicio: number; proxima: number; volta: number }
let toca: Toca | null = null

/** Agenda uma nota. Exportada para medir o volume fora do tempo real. */
export function agendarNota(ctx: BaseAudioContext, sanfona: PeriodicWave, destino: AudioNode, n: Nota, t: number): void {
  const vol = { melodia: 0.5, baixo: 0.7, acorde: 0.12 }[n.voz]
  const g = ganho(ctx, 0, destino)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.02)
  if (n.voz === 'melodia') g.gain.setValueAtTime(vol, Math.max(t + 0.02, t + n.dur - 0.04))
  g.gain.linearRampToValueAtTime(0, t + Math.max(0.06, n.dur))
  // duas palhetas levemente desafinadas dão o vibrato da sanfona
  const desafino = n.voz === 'melodia' ? [-6, 6] : [0]
  desafino.forEach((cents, k) => {
    const o = ctx.createOscillator()
    if (n.voz === 'baixo') o.type = 'triangle'
    else o.setPeriodicWave(sanfona)
    o.frequency.value = n.freq
    o.detune.value = cents
    o.connect(g)
    o.start(t)
    o.stop(t + Math.max(0.06, n.dur) + 0.02)
    if (k === 0) o.onended = () => g.disconnect()
  })
}

/** Ordem sorteada que não repete a música que acabou de tocar. */
export function sortearOrdem(ultima: number | undefined, sorte = Math.random): number[] {
  const ordem = MUSICAS.map((_, i) => i)
  for (let i = ordem.length - 1; i > 0; i--) {
    const k = Math.floor(sorte() * (i + 1))
    ;[ordem[i], ordem[k]] = [ordem[k]!, ordem[i]!]
  }
  if (ordem[0] === ultima) ordem.push(ordem.shift()!)
  return ordem
}

function carregarProxima(t: Toca, inicio: number): void {
  const atual = t.fila.shift()
  if (t.fila.length === 0) t.fila = sortearOrdem(atual)
  Object.assign(t, partitura(MUSICAS[t.fila[0]!]!), { inicio, proxima: 0, volta: 1 })
}

function comecarMusica(m: Mesa): void {
  if (toca) return
  const t: Toca = { timer: 0, fila: [], notas: [], duracao: 0, inicio: 0, proxima: 0, volta: 1 }
  toca = t
  carregarProxima(t, m.ctx.currentTime + 0.3)
  m.musica.gain.cancelScheduledValues(m.ctx.currentTime)
  m.musica.gain.setTargetAtTime(VOLUME_MUSICA, m.ctx.currentTime, 0.1)
  const encher = () => {
    const agora = m.ctx.currentTime
    for (;;) {
      const n = t.notas[t.proxima]
      if (!n) {
        const fim = t.inicio + t.duracao
        if (t.volta < VOLTAS) Object.assign(t, { inicio: fim, proxima: 0, volta: t.volta + 1 })
        else carregarProxima(t, fim + PAUSA_S)
        continue
      }
      const em = t.inicio + n.em
      if (em > agora + ADIANTE_S) return
      if (em >= agora) agendarNota(m.ctx, m.sanfona, m.musica, n, em)
      t.proxima++
    }
  }
  encher()
  t.timer = window.setInterval(encher, 400)
}

function pararMusica(): void {
  if (!toca || !mesa) return
  window.clearInterval(toca.timer)
  toca = null
  // o que já estava agendado sai com o barramento antigo
  mesa.musica.disconnect()
  mesa.musica = ganho(mesa.ctx, VOLUME_MUSICA, mesa.saida)
}

/** Abaixa a música por um tempo, para o som do fim aparecer. */
export function abaixarMusica(segundos: number): void {
  if (!mesa || !toca || !prefs.efeitos) return
  const { ctx, musica } = mesa
  musica.gain.setTargetAtTime(VOLUME_MUSICA * 0.2, ctx.currentTime, 0.1)
  musica.gain.setTargetAtTime(VOLUME_MUSICA, ctx.currentTime + segundos, 0.5)
}
