import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let janela: EventTarget

beforeEach(() => {
  janela = new EventTarget()
  vi.resetModules()
  vi.stubGlobal('window', janela)
  vi.stubGlobal('navigator', {})
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
})
afterEach(() => vi.unstubAllGlobals())

async function abrirApp() {
  const m = await import('../../src/ui/instalar')
  m.escutarInstalacao()
  return m
}

describe('instalar', () => {
  it('sem suporte do navegador, pede o passo a passo', async () => {
    expect(await (await abrirApp()).instalar()).toBe(false)
  })

  it('usa o pedido do navegador uma única vez', async () => {
    const m = await abrirApp()
    const prompt = vi.fn(async () => {})
    const ev = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt, userChoice: Promise.resolve({ outcome: 'dismissed' }),
    })
    janela.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(true)
    expect(await m.instalar()).toBe(true)
    expect(await m.instalar()).toBe(false)
    expect(prompt).toHaveBeenCalledTimes(1)
    expect(m.estaInstalado()).toBe(false)
  })

  it('avisa a tela quando termina de instalar', async () => {
    const m = await abrirApp()
    const ouvinte = vi.fn()
    m.assinar(ouvinte)
    janela.dispatchEvent(new Event('appinstalled'))
    expect(m.estaInstalado()).toBe(true)
    expect(ouvinte).toHaveBeenCalledOnce()
  })

  it('aberto pelo ícone já conta como instalado', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect((await abrirApp()).estaInstalado()).toBe(true)
  })

  it('reconhece o aparelho, inclusive iPad que se apresenta como Mac', async () => {
    const { aparelhoDe } = await abrirApp()
    expect(aparelhoDe('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe('ios')
    expect(aparelhoDe('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('ios')
    expect(aparelhoDe('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe('computador')
    expect(aparelhoDe('Mozilla/5.0 (Linux; Android 15; Pixel 8)', 5)).toBe('android')
  })
})
