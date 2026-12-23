import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'
import { gerarBatida, gravacaoDe, volumeDe } from '../../src/ui/tambores'
import { batidasDe, BATUCADAS, compassos, midi, MUSICAS, partitura, RITMOS } from '../../src/ui/musicas'

const guardado = new Map<string, string>()

beforeEach(() => {
  guardado.clear()
  vi.resetModules()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, v: string) => guardado.set(k, v),
  })
})
afterEach(() => vi.unstubAllGlobals())

const abrirApp = () => import('../../src/ui/som')

describe('preferências de som', () => {
  it('começa ligado; o mudo continua depois de fechar e abrir', async () => {
    const som = await abrirApp()
    expect(som.preferencias()).toEqual({ efeitos: true, musica: true })
    som.alternar('musica')
    som.alternar('efeitos')
    vi.resetModules()
    expect((await abrirApp()).preferencias()).toEqual({ efeitos: false, musica: false })
  })

  it('valor salvo inválido volta ao padrão', async () => {
    guardado.set('gdm.som', '{quebrado')
    expect((await abrirApp()).preferencias()).toEqual({ efeitos: true, musica: true })
  })

  it('sem suporte a áudio nem armazenamento, nada quebra', async () => {
    vi.stubGlobal('localStorage', undefined)
    const som = await abrirApp()
    expect(() => {
      som.liberar()
      som.tocar('impacto')
      som.calar()
      som.abaixarMusica(1)
      som.vibrar(10)
      som.alternar('efeitos')
      som.alternar('musica')
    }).not.toThrow()
  })
})

describe('músicas', () => {
  it('são 10 ou mais, com nomes diferentes', () => {
    expect(MUSICAS.length).toBeGreaterThanOrEqual(10)
    expect(new Set(MUSICAS.map((m) => m.nome)).size).toBe(MUSICAS.length)
  })

  it.each(MUSICAS.map((m) => [m.nome, m] as const))('%s: compassos fechados e um acorde por compasso', (_, m) => {
    const barras = compassos(m.melodia)
    expect(barras.map((b) => b.reduce((s, n) => s + n.dur, 0))).toEqual(barras.map(() => RITMOS[m.ritmo].colcheias))
    expect(m.acordes.split(' ')).toHaveLength(barras.length)
    const { notas, duracao } = partitura(m)
    expect(notas.every((n) => n.freq > 50 && n.freq < 1200 && n.dur > 0 && n.em + n.dur <= duracao)).toBe(true)
    // dois compassos, um sinal por meia colcheia
    for (const linha of m.tambores.split('|')) expect(linha).toMatch(new RegExp(`^[Ttsx.]{${RITMOS[m.ritmo].colcheias * 4}}$`))
  })

  it('lê as notas', () => {
    expect([midi('A4'), midi('C4'), midi('Bb3'), midi('F#5')]).toEqual([69, 60, 58, 78])
    expect(() => midi('H4')).toThrow()
  })

  it('o violão é o preferido, e os outros aparecem de vez em quando', async () => {
    const { sortearInstrumento } = await abrirApp()
    const vezes = { violao: 0, flauta: 0, gaita: 0, sanfona: 0 }
    for (let i = 0; i < 100; i++) vezes[sortearInstrumento(() => i / 100)]++
    expect(vezes.violao).toBeGreaterThanOrEqual(75)
    expect(Math.min(...Object.values(vezes))).toBeGreaterThan(0)
  })

  it('os tambores variam, menos na Tambores do Amanhecer, que abre só com eles', async () => {
    const { sortearTambores } = await abrirApp()
    const amanhecer = MUSICAS.find((m) => m.nome === 'Tambores do Amanhecer')!
    const punhos = MUSICAS.find((m) => m.nome === 'Punhos Cerrados')!
    const duelo = MUSICAS.find((m) => m.nome === 'Duelo')!
    const com = (m: typeof duelo) => [0, 0.99].map((n) => sortearTambores(m, () => n))
    expect([com(amanhecer), com(punhos), com(duelo)]).toEqual([[true, true], [true, false], [true, false]])
    expect(sortearTambores(punhos, () => 0.5)).toBe(true)
    expect(sortearTambores(duelo, () => 0.5)).toBe(false)
    const { notas, batidas } = partitura(amanhecer)
    expect(batidas[0]!.em).toBe(0)
    expect(notas[0]!.em).toBeCloseTo((16 * 30) / amanhecer.bpm)
  })

  it.each(BATUCADAS.map((b) => [b.nome, b] as const))('%s: desenhos do tamanho certo e batidas em ordem', (_, b) => {
    for (const desenho of Object.values(b.camadas)) expect(desenho).toMatch(new RegExp(`^[Xx.]{${b.virada.length * 2}}$`))
    expect(b.virada).toMatch(/^([Xx.]{12}|[Xx.]{16})$/)
    const { batidas, duracao } = batidasDe(b)
    expect(batidas.every((x, i) => x.em >= (batidas[i - 1]?.em ?? 0) && x.em < duracao)).toBe(true)
  })

  it.each(['T', 't', 's', 'x', 'a'] as const)('batida %s: começa e termina em silêncio, sem estourar, e nunca sai igual', (peca) => {
    const a = gerarBatida(peca, 44100)
    const pico = a.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    expect(pico).toBeCloseTo(1)
    expect(volumeDe(peca)).toBeLessThanOrEqual(1)
    expect(Math.abs(a[0]!)).toBe(0)
    expect(Math.abs(a.at(-1)!)).toBeLessThan(0.01)
    expect(gerarBatida(peca, 44100)).not.toEqual(a)
    for (const forca of [1, 0.6]) for (const n of [0, 0.9]) {
      expect(existsSync(`public/sons/${gravacaoDe(peca, forca, () => n)}.wav`)).toBe(true)
    }
  })

  it('a ordem sorteada tem todas e não repete a última', async () => {
    const { sortearOrdem } = await abrirApp()
    const total = MUSICAS.length + BATUCADAS.length
    for (let u = 0; u < total; u++) {
      const ordem = sortearOrdem(u)
      expect([...ordem].sort((a, b) => a - b)).toEqual(Array.from({ length: total }, (_, i) => i))
      expect(ordem[0]).not.toBe(u)
    }
  })
})
