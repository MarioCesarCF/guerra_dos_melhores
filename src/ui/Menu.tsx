import { useState } from 'react'
import { DECKS_FIXOS, sortearDeck } from '../dados/decks'
import { nomeCarta, urlVerso } from './arte'
import { VERSOS } from './sessao'
import type { Configuracao, Verso } from './sessao'

type Props = {
  podeContinuar: boolean
  onContinuar: () => void
  onIniciar: (c: Configuracao) => void
}

const novaSeed = () => (Math.random() * 2 ** 31) | 0

type EscolhaDeck = { fixo: number | null; seed: number }

export function Menu({ podeContinuar, onContinuar, onIniciar }: Props) {
  const [nomes, setNomes] = useState<[string, string]>(['', ''])
  const [versos, setVersos] = useState<[Verso, Verso]>(['merry', 'caveira'])
  const [decks, setDecks] = useState<[EscolhaDeck, EscolhaDeck]>([
    { fixo: null, seed: novaSeed() },
    { fixo: null, seed: novaSeed() },
  ])

  const cartasDo = (d: EscolhaDeck) => (d.fixo === null ? sortearDeck(d.seed) : DECKS_FIXOS[d.fixo]!.cartas)
  const mudar = <T,>(par: [T, T], i: 0 | 1, v: T): [T, T] => (i === 0 ? [v, par[1]] : [par[0], v])

  return (
    <main className="menu">
      <h1>Guerra dos Melhores</h1>
      {podeContinuar && <button className="primario grande" onClick={onContinuar}>Continuar partida</button>}

      {([0, 1] as const).map((i) => (
        <section key={i} className="config">
          <h2>Jogador {i + 1}</h2>
          <input
            placeholder={`Jogador ${i + 1}`} value={nomes[i]} maxLength={20}
            onChange={(ev) => setNomes(mudar(nomes, i, ev.target.value))}
          />
          <div className="versos" role="radiogroup" aria-label="Verso do deck">
            {VERSOS.map((v) => (
              <button
                key={v} role="radio" aria-checked={versos[i] === v}
                className={`verso ${versos[i] === v ? 'marcado' : ''}`}
                onClick={() => setVersos(mudar(versos, i, v))}
              >
                <img src={urlVerso(v)} alt={`Verso ${v}`} />
              </button>
            ))}
          </div>
          {DECKS_FIXOS.length > 0 && (
            <select
              value={decks[i].fixo ?? ''}
              onChange={(ev) => setDecks(mudar(decks, i, { ...decks[i], fixo: ev.target.value === '' ? null : Number(ev.target.value) }))}
            >
              <option value="">Aleatório</option>
              {DECKS_FIXOS.map((d, k) => <option key={d.nome} value={k}>{d.nome}</option>)}
            </select>
          )}
          <p className="deck">{cartasDo(decks[i]).map(nomeCarta).join(' · ')}</p>
          {decks[i].fixo === null && (
            <button onClick={() => setDecks(mudar(decks, i, { fixo: null, seed: novaSeed() }))}>Sortear de novo</button>
          )}
        </section>
      ))}

      <button
        className="primario grande"
        onClick={() => onIniciar({ seed: novaSeed(), decks: [cartasDo(decks[0]), cartasDo(decks[1])], nomes, versos })}
      >
        Nova partida
      </button>
    </main>
  )
}
