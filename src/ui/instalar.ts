/** Evento do Chrome/Edge/Samsung Internet; ainda não existe nos tipos do TypeScript. */
type PedidoDeInstalacao = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type Aparelho = 'ios' | 'android' | 'computador'

let pedido: PedidoDeInstalacao | null = null
let instalado = false
const ouvintes = new Set<() => void>()
const avisar = () => ouvintes.forEach((f) => f())

export function assinar(f: () => void): () => void {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}

/** Já aberto pelo ícone, ou instalado agora há pouco nesta aba. */
export const estaInstalado = () => instalado

/** O navegador dispara o evento uma vez, logo ao abrir: precisa ser chamado antes de montar a tela. */
export function escutarInstalacao(): void {
  instalado =
    matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault()
    pedido = ev as PedidoDeInstalacao
  })
  window.addEventListener('appinstalled', () => {
    pedido = null
    instalado = true
    avisar()
  })
}

/** Abre a janela de instalação do navegador. `false`: ele não oferece, mostre o passo a passo. */
export async function instalar(): Promise<boolean> {
  if (!pedido) return false
  const p = pedido
  pedido = null // cada pedido só pode ser usado uma vez
  try {
    await p.prompt()
    await p.userChoice
    return true
  } catch {
    return false
  }
}

/** O iPad se apresenta como Mac; a tela de toque é o que o diferencia. */
export function aparelhoDe(userAgent: string, toques: number): Aparelho {
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && toques > 1)) return 'ios'
  return /Android/.test(userAgent) ? 'android' : 'computador'
}
