import { custo, poder, totais } from '../motor'
import { noLocal, nomeLocal, capacidade } from '../motor/nucleo'
import type { CartaInst, Estado, Lado } from '../motor'
import { Carta } from './Carta'
import { urlCarta, urlVersoLocal } from './arte'
import type { Verso } from './sessao'

type Props = {
  estado: Estado
  /** quem fica embaixo na tela */
  lado: Lado
  versos: [Verso, Verso]
  /** planejando: mostra as jogadas pendentes e as cartas ocultas do jogador de baixo */
  modo: 'planejando' | 'publico'
  /** locais que aceitam a carta em mãos (destacados) */
  validos?: Set<number>
  destaque?: Set<string>
  /** online: a pontuação de cada um fica do seu lado do local; senão, as duas embaixo dele */
  placarSeparado?: boolean
  onLocal?: (local: number) => void
  onFaixa?: (local: number) => void
  onCarta?: (uid: string) => void
}

export function Mesa({ estado: e, lado, versos, modo, validos, destaque, placarSeparado, onLocal, onFaixa, onCarta }: Props) {
  const placar = totais(e)
  const ordem = e.locais.map((_, i) => i).sort((a, b) => e.locais[a]!.posicao - e.locais[b]!.posicao)
  const oponente: Lado = lado === 0 ? 1 : 0

  const cartaNaMesa = (c: CartaInst) => {
    const meuOculta = modo === 'planejando' && c.dono === lado && c.oculta
    const virada = !c.revelada || (c.oculta && !meuOculta)
    return (
      <Carta
        key={c.uid}
        cartaId={c.cartaId}
        arte={c.arte}
        custo={custo(e, c.uid)}
        poder={virada ? 0 : poder(e, c.uid)}
        virada={virada}
        verso={versos[c.dono]}
        destaque={destaque?.has(c.uid)}
        onClick={onCarta && !virada ? () => onCarta(c.uid) : undefined}
      />
    )
  }

  const lado_ = (i: number, quem: Lado) => {
    const cartas = noLocal(e, i, quem).map(cartaNaMesa)
    const pendentes =
      modo === 'planejando' && quem === lado
        ? e.jogadores[lado].jogadas
            .filter((j) => j.tipo === 'jogar' && j.local === i)
            .map((j) => {
              const c = e.cartas[j.uid]!
              return <Carta key={j.uid} cartaId={c.cartaId} arte={c.arte} custo={custo(e, j.uid, i)} poder={poder(e, j.uid)} verso={versos[quem]} pendente />
            })
        : []
    return (
      <div className={`lado ${quem === lado ? 'eu' : 'oponente'}`}>
        {cartas}
        {pendentes}
        {Array.from({ length: Math.max(0, capacidade(e, i) - cartas.length - pendentes.length) }, (_, k) => (
          <div key={`v${k}`} className="vaga" />
        ))}
      </div>
    )
  }

  return (
    <div className="mesa">
      {ordem.map((i) => {
        const l = e.locais[i]!
        if (l.removido) {
          return (
            <div key={i} className="coluna removida">
              <div className="faixa">Removido</div>
            </div>
          )
        }
        const [pOp, pEu] = [placar[i]![oponente], placar[i]![lado]]
        return (
          <div
            key={i}
            className={`coluna ${validos?.has(i) ? 'valido' : ''}`}
            data-local={i}
            onClick={onLocal ? () => onLocal(i) : undefined}
          >
            {lado_(i, oponente)}
            <div className="centro">
              {placarSeparado && <div className="placar um"><b className={pOp > pEu ? 'lidera' : ''}>{pOp}</b></div>}
              <div className="faixa" onClick={onFaixa ? (ev) => { ev.stopPropagation(); onFaixa(i) } : undefined}>
                <img src={l.revelado ? urlCarta(l.cartaId) : urlVersoLocal()} alt={l.revelado ? nomeLocal(e, i) : 'Local oculto'} draggable={false} />
                <span className="nome-local">{l.revelado ? nomeLocal(e, i) : '?'}</span>
              </div>
              <div className={`placar ${placarSeparado ? 'um' : ''}`}>
                {!placarSeparado && <b className={pOp > pEu ? 'lidera' : ''}>{pOp}</b>}
                <b className={pEu > pOp ? 'lidera' : ''}>{pEu}</b>
              </div>
            </div>
            {lado_(i, lado)}
          </div>
        )
      })}
    </div>
  )
}
