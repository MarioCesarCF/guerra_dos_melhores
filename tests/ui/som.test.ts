import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { compassos, midi, MUSICAS, partitura, RITMOS } from '../../src/ui/musicas'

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
  })

  it('lê as notas', () => {
    expect([midi('A4'), midi('C4'), midi('Bb3'), midi('F#5')]).toEqual([69, 60, 58, 78])
    expect(() => midi('H4')).toThrow()
  })

  it('a ordem sorteada tem todas e não repete a última', async () => {
    const { sortearOrdem } = await abrirApp()
    for (let u = 0; u < MUSICAS.length; u++) {
      const ordem = sortearOrdem(u)
      expect([...ordem].sort((a, b) => a - b)).toEqual(MUSICAS.map((_, i) => i))
      expect(ordem[0]).not.toBe(u)
    }
  })
})
