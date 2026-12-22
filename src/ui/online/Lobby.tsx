import { useState } from 'react'
import { montarLink } from '../../online/codigo'

type Props = { codigo: string; onCancelar: () => void; onInicio: () => void }

/** Espera do oponente, com o código para passar adiante. */
export function Lobby({ codigo, onCancelar, onInicio }: Props) {
  const [copiado, setCopiado] = useState<'nao' | 'sim' | 'falhou'>('nao')
  const link = montarLink(codigo, location.origin + import.meta.env.BASE_URL)

  const compartilhar = async () => {
    if (navigator.share) {
      try {
        return await navigator.share({ title: 'Guerra dos Melhores', text: `Bora jogar? Código da sala: ${codigo}`, url: link })
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return // fechou o menu
      }
    }
    try {
      await navigator.clipboard.writeText(link)
      setCopiado('sim')
    } catch {
      setCopiado('falhou')
    }
  }

  return (
    <main className="menu lobby">
      <h1>Sala criada</h1>
      <p>Passe este código para o outro jogador:</p>
      <p className="codigo">{codigo}</p>
      <button className="primario grande" onClick={compartilhar}>Compartilhar convite</button>
      {copiado === 'sim' && <p role="status">Link copiado.</p>}
      {copiado === 'falhou' && <p className="link">{link}</p>}
      <p className="pulsando" role="status">Esperando o oponente entrar…</p>
      <div className="acoes">
        <button onClick={onInicio}>Ir para o início</button>
        <button className="perigo" onClick={onCancelar}>Cancelar sala</button>
      </div>
    </main>
  )
}
