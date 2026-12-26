import { useState } from 'react'
import { cartasDo, deckSorteado, novaSeed } from '../dados/decks'
import type { EscolhaDeck } from '../dados/decks'
import { ConfigJogador } from './ConfigJogador'
import type { Configuracao, Verso } from './sessao'

type Props = {
  onIniciar: (c: Configuracao) => void
  onVoltar: () => void
}

/** Nome, verso e deck dos dois jogadores antes de uma partida no mesmo celular. */
export function MesmoCelular({ onIniciar, onVoltar }: Props) {
  const [nomes, setNomes] = useState<[string, string]>(['', ''])
  const [versos, setVersos] = useState<[Verso, Verso]>(['merry', 'caveira'])
  const [decks, setDecks] = useState<[EscolhaDeck, EscolhaDeck]>(() => [deckSorteado(), deckSorteado()])
  const mudar = <T,>(par: [T, T], i: 0 | 1, v: T): [T, T] => (i === 0 ? [v, par[1]] : [par[0], v])

  return (
    <main className="menu">
      <h1>Mesmo celular</h1>
      {([0, 1] as const).map((i) => (
        <ConfigJogador
          key={i} titulo={`Jogador ${i + 1}`} rotuloNome={`Jogador ${i + 1}`}
          nome={nomes[i]} onNome={(n) => setNomes(mudar(nomes, i, n))}
          verso={versos[i]} onVerso={(v) => setVersos(mudar(versos, i, v))}
          deck={decks[i]} onDeck={(d) => setDecks(mudar(decks, i, d))}
        />
      ))}
      <button
        className="primario grande"
        onClick={() => onIniciar({ seed: novaSeed(), decks: [cartasDo(decks[0]), cartasDo(decks[1])], nomes, versos })}
      >
        Nova partida
      </button>
      <button onClick={onVoltar}>Voltar</button>
    </main>
  )
}
