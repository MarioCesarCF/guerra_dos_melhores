import { useState } from 'react'
import type { CSSProperties } from 'react'
import { novaSeed, sortearDeck } from '../dados/decks'
import { cartaDeJogo } from '../motor/dados'
import { BotaoInstalar } from './BotaoInstalar'
import { BotoesDeSom } from './BotoesDeSom'
import { Carta } from './Carta'
import { jaConvidou, marcarConvite } from './tutorial-roteiro'

type Props = {
  podeContinuar: boolean
  onContinuar: () => void
  onMesmoCelular: () => void
  onCartas: () => void
  onTutorial: () => void
  /** código da sala online em andamento neste aparelho */
  sala: string | null
  onOnline: () => void
}

const NO_LEQUE = 5

/** Tela inicial. As cartas do leque mudam a cada abertura. */
export function Menu({ podeContinuar, onContinuar, onMesmoCelular, onCartas, onTutorial, sala, onOnline }: Props) {
  const [leque] = useState(() => sortearDeck(novaSeed()).slice(0, NO_LEQUE))
  const [convite, setConvite] = useState(() => !jaConvidou())
  const dispensar = () => {
    marcarConvite()
    setConvite(false)
  }
  const aprender = () => {
    dispensar()
    onTutorial()
  }
  const continuar = podeContinuar && (
    <button className={`grande ${sala ? '' : 'primario'}`} onClick={onContinuar}>Continuar partida</button>
  )

  return (
    <main className={`inicio ${podeContinuar ? 'cheio' : ''}`}>
      <div className="ceu">
        <h1>Guerra <span>dos Melhores</span></h1>
        <div className="mao-inicio" aria-hidden>
          {leque.map((id, i) => (
            <div key={id} style={{ '--i': i - (NO_LEQUE - 1) / 2 } as CSSProperties}>
              <Carta cartaId={id} custo={cartaDeJogo(id).custo} poder={cartaDeJogo(id).poder} verso="merry" />
            </div>
          ))}
        </div>
      </div>
      <div className="mar">
        <nav className="opcoes-inicio" aria-label="Jogar">
          {!sala && continuar}
          <button className={`grande ${sala || !podeContinuar ? 'primario' : ''}`} onClick={onOnline}>
            {sala ? `Voltar para a sala ${sala}` : 'Jogar online'}
          </button>
          {sala && continuar}
          <button className="grande" onClick={onMesmoCelular}>Mesmo celular</button>
          <div className="par">
            <button className="grande" onClick={aprender}>Como jogar</button>
            <button className="grande" onClick={onCartas}>Cartas</button>
          </div>
        </nav>
        <BotoesDeSom />
        <BotaoInstalar />
      </div>
      {convite && (
        <div className="modal">
          <div className="detalhe" role="dialog" aria-label="Primeira vez aqui?">
            <h2>Primeira vez aqui?</h2>
            <p>Aprenda as regras jogando uma partida curta contra um oponente de treino.</p>
            <div className="acoes">
              <button className="primario" onClick={aprender}>Aprender</button>
              <button onClick={dispensar}>Agora não</button>
            </div>
            <p className="pequeno">Depois, é só tocar em “Como jogar”.</p>
          </div>
        </div>
      )}
    </main>
  )
}
