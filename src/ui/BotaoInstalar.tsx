import { useState, useSyncExternalStore } from 'react'
import { aparelhoDe, assinar, estaInstalado, instalar } from './instalar'
import type { Aparelho } from './instalar'

const PASSOS: Record<Aparelho, string[]> = {
  ios: [
    'Abra esta página no Safari.',
    'Toque em Compartilhar (quadrado com a seta para cima). Se não aparecer, toque antes em ⋯.',
    'Escolha “Adicionar à Tela de Início” e confirme.',
  ],
  android: [
    'Abra esta página no Chrome.',
    'Toque no menu ⋮, no canto de cima.',
    'Escolha “Instalar app” ou “Adicionar à tela inicial” e confirme.',
  ],
  computador: [
    'Abra esta página no Chrome ou no Edge.',
    'Clique no ícone de instalar, no fim da barra de endereço.',
    'Confirme em “Instalar”.',
  ],
}

/** Instala o jogo no aparelho. Some quando ele já está aberto como app. */
export function BotaoInstalar() {
  const instalado = useSyncExternalStore(assinar, estaInstalado)
  const [ajuda, setAjuda] = useState(false)
  if (instalado) return null
  const fechar = () => setAjuda(false)
  return (
    <>
      <button onClick={async () => setAjuda(!(await instalar()))}>📲 Instalar o jogo</button>
      {ajuda && (
        <div className="modal" onClick={fechar}>
          <div className="detalhe" role="dialog" aria-label="Instalar o jogo" onClick={(ev) => ev.stopPropagation()}>
            <h2>Instalar o jogo</h2>
            <ol className="passos">
              {PASSOS[aparelhoDe(navigator.userAgent, navigator.maxTouchPoints)].map((p) => <li key={p}>{p}</li>)}
            </ol>
            <p className="pequeno">Já instalou? Abra pelo ícone “Guerra” na tela inicial.</p>
            <button onClick={fechar}>Fechar</button>
          </div>
        </div>
      )}
    </>
  )
}
