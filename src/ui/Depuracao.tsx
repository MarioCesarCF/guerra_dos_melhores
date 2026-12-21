import type { Estado } from '../motor'
import { descrever } from './eventos'

type Props = { estado: Estado; nomes: [string, string]; onFechar: () => void }

/** Log dos eventos da partida, para tirar dúvidas de regra. */
export function Depuracao({ estado: e, nomes, onFechar }: Props) {
  const linhas = e.log.map((ev) => descrever(e, ev, nomes)).filter((l): l is string => !!l)
  return (
    <div className="modal" onClick={onFechar}>
      <div className="detalhe depuracao" onClick={(ev) => ev.stopPropagation()}>
        <h2>Log da partida</h2>
        <p className="pequeno">seed {e.seed} · turno {e.turno}</p>
        <ol>
          {linhas.slice(-200).map((l, k) => <li key={k}>{l}</li>)}
        </ol>
        <button onClick={onFechar}>Fechar</button>
      </div>
    </div>
  )
}
