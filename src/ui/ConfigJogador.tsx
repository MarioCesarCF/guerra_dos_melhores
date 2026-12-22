import { cartasDo, DECKS_FIXOS, deckSorteado } from '../dados/decks'
import type { EscolhaDeck } from '../dados/decks'
import { nomeCarta, urlVerso } from './arte'
import { VERSOS } from './sessao'
import type { Verso } from './sessao'

type Props = {
  titulo: string
  rotuloNome: string
  nome: string
  onNome: (nome: string) => void
  verso: Verso
  onVerso: (v: Verso) => void
  deck: EscolhaDeck
  onDeck: (d: EscolhaDeck) => void
}

/** Nome, verso e deck de um jogador. */
export function ConfigJogador({ titulo, rotuloNome, nome, onNome, verso, onVerso, deck, onDeck }: Props) {
  return (
    <section className="config">
      <h2>{titulo}</h2>
      <input aria-label={rotuloNome} placeholder={rotuloNome} value={nome} maxLength={20} onChange={(ev) => onNome(ev.target.value)} />
      <div className="versos" role="radiogroup" aria-label="Verso do deck">
        {VERSOS.map((v) => (
          <button
            key={v} role="radio" aria-checked={verso === v}
            className={`verso ${verso === v ? 'marcado' : ''}`}
            onClick={() => onVerso(v)}
          >
            <img src={urlVerso(v)} alt={`Verso ${v}`} />
          </button>
        ))}
      </div>
      {DECKS_FIXOS.length > 0 && (
        <select
          aria-label="Deck" value={deck.fixo ?? ''}
          onChange={(ev) => onDeck({ ...deck, fixo: ev.target.value === '' ? null : Number(ev.target.value) })}
        >
          <option value="">Aleatório</option>
          {DECKS_FIXOS.map((d, k) => <option key={d.nome} value={k}>{d.nome}</option>)}
        </select>
      )}
      <p className="deck">{cartasDo(deck).map(nomeCarta).join(' · ')}</p>
      {deck.fixo === null && <button onClick={() => onDeck(deckSorteado())}>Sortear de novo</button>}
    </section>
  )
}
