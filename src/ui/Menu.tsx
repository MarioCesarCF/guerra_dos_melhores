import { useState } from 'react'
import { cartasDo, deckSorteado, novaSeed } from '../dados/decks'
import type { EscolhaDeck } from '../dados/decks'
import { BotaoInstalar } from './BotaoInstalar'
import { BotoesDeSom } from './BotoesDeSom'
import { ConfigJogador } from './ConfigJogador'
import type { Configuracao, Verso } from './sessao'

type Props = {
  podeContinuar: boolean
  onContinuar: () => void
  onIniciar: (c: Configuracao) => void
  /** código da sala online em andamento neste aparelho */
  sala: string | null
  onOnline: () => void
}

export function Menu({ podeContinuar, onContinuar, onIniciar, sala, onOnline }: Props) {
  const [nomes, setNomes] = useState<[string, string]>(['', ''])
  const [versos, setVersos] = useState<[Verso, Verso]>(['merry', 'caveira'])
  const [decks, setDecks] = useState<[EscolhaDeck, EscolhaDeck]>(() => [deckSorteado(), deckSorteado()])
  const mudar = <T,>(par: [T, T], i: 0 | 1, v: T): [T, T] => (i === 0 ? [v, par[1]] : [par[0], v])

  return (
    <main className="menu">
      <h1>Guerra dos Melhores</h1>
      <BotoesDeSom />
      <button className="primario grande" onClick={onOnline}>{sala ? `Voltar para a sala ${sala}` : 'Jogar online'}</button>
      <BotaoInstalar />

      <h2 className="divisor">No mesmo celular</h2>
      {podeContinuar && <button className="grande" onClick={onContinuar}>Continuar partida</button>}
      {([0, 1] as const).map((i) => (
        <ConfigJogador
          key={i} titulo={`Jogador ${i + 1}`} rotuloNome={`Jogador ${i + 1}`}
          nome={nomes[i]} onNome={(n) => setNomes(mudar(nomes, i, n))}
          verso={versos[i]} onVerso={(v) => setVersos(mudar(versos, i, v))}
          deck={decks[i]} onDeck={(d) => setDecks(mudar(decks, i, d))}
        />
      ))}
      <button
        className="grande"
        onClick={() => onIniciar({ seed: novaSeed(), decks: [cartasDo(decks[0]), cartasDo(decks[1])], nomes, versos })}
      >
        Nova partida
      </button>
    </main>
  )
}
