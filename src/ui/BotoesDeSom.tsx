import { useSyncExternalStore } from 'react'
import { alternar, assinar, preferencias } from './som'

/** Liga e desliga a música e os efeitos. A escolha fica salva no aparelho. */
export function BotoesDeSom() {
  const p = useSyncExternalStore(assinar, preferencias)
  return (
    <div className="botoes-som">
      <button aria-pressed={p.musica} onClick={() => alternar('musica')}>🎵 Música {p.musica ? 'ligada' : 'desligada'}</button>
      <button aria-pressed={p.efeitos} onClick={() => alternar('efeitos')}>{p.efeitos ? '🔊 Sons ligados' : '🔇 Sons desligados'}</button>
    </div>
  )
}
