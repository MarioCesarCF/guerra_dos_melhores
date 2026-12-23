// Efeitos sonoros e música gerados na hora (Web Audio). Só a percussão usa arquivos, guardados no
// aparelho junto com o app: tudo funciona sem internet.
// Sem suporte a áudio, tudo aqui vira "não faz nada" e o jogo segue.
import { batidasDe, BATUCADAS, MUSICAS, partitura } from './musicas'
import type { Batida, Musica, Nota } from './musicas'
import { gerarBatida, GRAVACOES, gravacaoDe, volumeDe } from './tambores'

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
  // estalos de algo rachando e o ronco longo do trovão
  trovao: [
    { de: 2600, para: 500, dur: 0.14, vol: 2.2 }, { de: 1900, para: 300, dur: 0.16, vol: 2, em: 0.13 },
    { de: 1400, para: 220, dur: 0.22, vol: 2, em: 0.3 }, { de: 420, para: 70, dur: 1.4, vol: 1.2, em: 0.34 },
    { de: 170, para: 50, dur: 3.2, vol: 2, em: 0.4 }, { de: 240, para: 60, dur: 2.2, vol: 2, em: 1 },
    { onda: 'sine', de: 72, para: 26, dur: 1.8, vol: 0.7, em: 0.34 },
  ],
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

type Mesa = { ctx: AudioContext; saida: AudioNode; efeitos: GainNode; musica: GainNode; ruido: AudioBuffer; ondas: Ondas; banco: Banco }
let mesa: Mesa | null = null

const VOLUME_EFEITOS = 0.5
const VOLUME_MUSICA = 0.032

const ganho = (ctx: BaseAudioContext, valor: number, destino: AudioNode | AudioParam): GainNode => {
  const g = ctx.createGain()
  g.gain.value = valor
  if (destino instanceof AudioParam) g.connect(destino)
  else g.connect(destino)
  return g
}

export type Instrumento = 'violao' | 'flauta' | 'gaita' | 'sanfona'
type Ondas = Record<Exclude<Instrumento, 'flauta'>, PeriodicWave>

/** Timbres com harmônicos próprios; a flauta usa uma onda simples do navegador. */
export const criarOndas = (ctx: BaseAudioContext): Ondas => {
  const onda = (harmonicos: number[]) => ctx.createPeriodicWave(new Float32Array(harmonicos.length), new Float32Array(harmonicos))
  return {
    violao: onda([0, 1, 0.5, 0.25, 0.12, 0.06]),
    gaita: onda([0, 1, 0.25, 0.6, 0.15, 0.35, 0.1, 0.15]),
    sanfona: onda([0, 1, 0.55, 0.4, 0.22, 0.14, 0.08, 0.05]),
  }
}

/** Violão quase sempre; os outros de vez em quando, para a música voltar diferente. */
export function sortearInstrumento(sorte = Math.random): Instrumento {
  const n = sorte()
  return n < 0.8 ? 'violao' : n < 0.88 ? 'flauta' : n < 0.95 ? 'gaita' : 'sanfona'
}

/** As músicas de batalha quase sempre têm tambores; as outras, de vez em quando. */
export const sortearTambores = (m: Musica, sorte = Math.random): boolean => sorte() < (m.chanceTambores ?? 0.35)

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
      ctx, saida: limitador, ruido, ondas: criarOndas(ctx), banco: new Map(),
      efeitos: ganho(ctx, VOLUME_EFEITOS, limitador), musica: ganho(ctx, VOLUME_MUSICA, limitador),
    }
    void carregarGravacoes(ctx, mesa.banco)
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

type Toca = { instrumento: Instrumento; timer: number; fila: number[]; notas: (Nota | Batida)[]; duracao: number; inicio: number; proxima: number; volta: number }
let toca: Toca | null = null

type Banco = Map<string, AudioBuffer>

/** Num tambor de verdade o pico é curto: com o mesmo pico, soa mais baixo que o calculado. */
const GANHO_GRAVADO = 1.7

export async function carregarGravacoes(ctx: BaseAudioContext, banco: Banco): Promise<void> {
  const nomes = Object.values(GRAVACOES).flatMap((n) => [`${n}-1`, `${n}-2`])
  await Promise.all(nomes.map(async (nome) => {
    try {
      const r = await fetch(`${import.meta.env.BASE_URL}sons/${nome}.wav`)
      if (r.ok) banco.set(nome, await ctx.decodeAudioData(await r.arrayBuffer()))
    } catch {
      /* fica a batida calculada */
    }
  }))
}

/** Toca uma batida: a gravação ou, na falta dela, a calculada, que fica guardada. */
export function agendarBatida(ctx: BaseAudioContext, banco: Banco, destino: AudioNode, b: Batida, t: number): void {
  const nome = gravacaoDe(b.peca, b.forca)
  const gravada = banco.get(nome)
  let som = gravada ?? banco.get(`${nome} calculada`)
  if (!som) {
    const dados = gerarBatida(b.peca, ctx.sampleRate)
    som = ctx.createBuffer(1, dados.length, ctx.sampleRate)
    som.copyToChannel(dados, 0)
    banco.set(`${nome} calculada`, som)
  }
  // força, afinação e tempo variam um pouco, como na mão de quem toca
  const g = ganho(ctx, (gravada ? GANHO_GRAVADO : 1) * volumeDe(b.peca) * b.forca * (0.85 + Math.random() * 0.15), destino)
  const fonte = ctx.createBufferSource()
  fonte.buffer = som
  fonte.playbackRate.value = 0.98 + Math.random() * 0.04
  fonte.connect(g)
  fonte.start(t + Math.random() * 0.007)
  fonte.onended = () => g.disconnect()
}

/** Agenda uma nota. Exportada para medir o volume fora do tempo real. */
export function agendarNota(ctx: BaseAudioContext, ondas: Ondas, instrumento: Instrumento, destino: AudioNode, n: Nota, t: number): void {
  // a gaita só canta; quem acompanha é o violão
  if (instrumento === 'gaita' && n.voz !== 'melodia') instrumento = 'violao'
  const vol = { melodia: instrumento === 'gaita' ? 0.4 : 0.5, baixo: 0.7, acorde: 0.12 }[n.voz]
  const g = ganho(ctx, 0, destino)
  let dur = Math.max(0.1, n.dur)
  g.gain.setValueAtTime(0, t)
  if (instrumento === 'violao') {
    // corda: ataque seco e o som morrendo aos poucos
    dur = n.voz === 'acorde' ? 0.7 : Math.max(n.dur, 0.9)
    g.gain.linearRampToValueAtTime(vol * 1.2, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  } else {
    g.gain.linearRampToValueAtTime(vol, t + (instrumento === 'sanfona' ? 0.02 : 0.045))
    if (n.voz === 'melodia') g.gain.setValueAtTime(vol, Math.max(t + 0.055, t + n.dur - 0.04))
    g.gain.linearRampToValueAtTime(0, t + dur)
  }
  // duas palhetas levemente desafinadas dão o vibrato da sanfona
  const desafino = instrumento === 'sanfona' && n.voz === 'melodia' ? [-6, 6] : [0]
  desafino.forEach((cents, k) => {
    const o = ctx.createOscillator()
    if (n.voz === 'baixo') o.type = 'triangle'
    else if (instrumento === 'flauta') o.type = n.voz === 'melodia' ? 'triangle' : 'sine'
    else o.setPeriodicWave(ondas[instrumento])
    o.frequency.value = n.freq
    o.detune.value = cents
    if (instrumento === 'gaita') {
      // a nota entra um pouco baixa e sobe, e depois treme
      o.detune.setValueAtTime(-45, t)
      o.detune.linearRampToValueAtTime(0, t + 0.07)
      const tremor = ctx.createOscillator()
      tremor.frequency.value = 5.5
      tremor.connect(ganho(ctx, 14, o.detune))
      tremor.start(t + 0.12)
      tremor.stop(t + 0.12 + dur)
    }
    o.connect(g)
    o.start(t)
    o.stop(t + dur + 0.02)
    if (k === 0) o.onended = () => g.disconnect()
  })
}

/** Ordem sorteada que não repete a música que acabou de tocar. */
export function sortearOrdem(ultima: number | undefined, sorte = Math.random): number[] {
  const ordem = [...MUSICAS, ...BATUCADAS].map((_, i) => i)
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
  const musica = MUSICAS[t.fila[0]!]
  const { notas, batidas, duracao } = musica
    ? partitura(musica)
    : { notas: [], ...batidasDe(BATUCADAS[t.fila[0]! - MUSICAS.length]!) }
  const tudo = !musica || sortearTambores(musica) ? [...notas, ...batidas].sort((x, y) => x.em - y.em) : notas
  Object.assign(t, { notas: tudo, duracao, instrumento: sortearInstrumento(), inicio, proxima: 0, volta: 1 })
}

function comecarMusica(m: Mesa): void {
  if (toca) return
  const t: Toca = { instrumento: 'violao', timer: 0, fila: [], notas: [], duracao: 0, inicio: 0, proxima: 0, volta: 1 }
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
      if (em >= agora) {
        if ('peca' in n) agendarBatida(m.ctx, m.banco, m.musica, n, em)
        else agendarNota(m.ctx, m.ondas, t.instrumento, m.musica, n, em)
      }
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
  musica.gain.setTargetAtTime(VOLUME_MUSICA * 0.5, ctx.currentTime, 0.1)
  musica.gain.setTargetAtTime(VOLUME_MUSICA, ctx.currentTime + segundos, 0.5)
}
