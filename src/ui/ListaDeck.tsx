import type { Estado, Lado } from '../motor'
import { urlCarta } from './arte'
import { listaDoDeck, NOME_ONDE } from './ondeEstao'
import type { ItemDeck, Onde } from './ondeEstao'

type Props = { estado: Estado; lado: Lado; onFechar: () => void }

const ORDEM: Onde[] = ['deck', 'mao', 'campo', 'cemiterio', 'fora']

function Linhas({ itens }: { itens: ItemDeck[] }) {
  return (
    <ul className="lista-deck">
      {itens.map((c) => (
        <li key={c.uid} className={c.onde === 'cemiterio' || c.onde === 'fora' ? 'perdida' : ''}>
          <img src={urlCarta(c.cartaId)} alt="" />
          <span>{c.nome}{c.nota && <small> ({c.nota})</small>}</span>
          <b className={`onde em-${c.onde}`}>{NOME_ONDE[c.onde]}</b>
        </li>
      ))}
    </ul>
  )
}

/** Todas as cartas do jogador, em ordem alfabética, e onde cada uma está. */
export function ListaDeck({ estado, lado, onFechar }: Props) {
  const { iniciais, extras } = listaDoDeck(estado, lado)
  const conta = (o: Onde) => iniciais.filter((c) => c.onde === o).length
  return (
    <div className="modal" onClick={onFechar}>
      <div className="detalhe painel-deck" onClick={(ev) => ev.stopPropagation()}>
        <h2>Suas cartas</h2>
        <p className="pequeno">{ORDEM.filter((o) => conta(o) > 0).map((o) => `${NOME_ONDE[o]} ${conta(o)}`).join(' · ')}</p>
        <Linhas itens={iniciais} />
        {extras.length > 0 && (
          <>
            <h3>Vieram durante a partida</h3>
            <Linhas itens={extras} />
          </>
        )}
        <button className="primario" onClick={onFechar}>Fechar</button>
      </div>
    </div>
  )
}
