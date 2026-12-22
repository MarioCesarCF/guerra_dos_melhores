import { custo, poder } from '../motor'
import { cartaDeJogo, cartaLocal } from '../motor/dados'
import type { Estado } from '../motor'
import { Carta } from './Carta'
import type { Verso } from './sessao'
import { urlCarta, urlVersoLocal } from './arte'

type Alvo = { tipo: 'carta'; uid: string } | { tipo: 'local'; local: number }

type Props = {
  estado: Estado
  alvo: Alvo
  verso: Verso
  onFechar: () => void
  /** botão extra (ex.: mover o Koby) */
  acoes?: { rotulo: string; onClick: () => void }[]
}

export type { Alvo }

export function DetalheCarta({ estado: e, alvo, verso, onFechar, acoes }: Props) {
  if (alvo.tipo === 'local') {
    const l = e.locais[alvo.local]!
    if (!l.revelado) {
      return (
        <div className="modal" onClick={onFechar}>
          <div className="detalhe" onClick={(ev) => ev.stopPropagation()}>
            <img className="detalhe-local" src={urlVersoLocal()} alt="Local oculto" />
            <h2>Local oculto</h2>
            <p className="habilidade">Será revelado no turno {alvo.local + 1}.</p>
            <button onClick={onFechar}>Fechar</button>
          </div>
        </div>
      )
    }
    const c = cartaLocal(l.cartaId)
    return (
      <div className="modal" onClick={onFechar}>
        <div className="detalhe" onClick={(ev) => ev.stopPropagation()}>
          <img className="detalhe-local" src={urlCarta(l.cartaId)} alt={c.nome} />
          <h2>{c.nome}</h2>
          <p className="habilidade">{c.habilidade || 'Sem efeito.'}</p>
          {c.frase && <p className="frase">{c.frase}</p>}
          <button onClick={onFechar}>Fechar</button>
        </div>
      </div>
    )
  }
  const inst = e.cartas[alvo.uid]!
  const c = cartaDeJogo(inst.cartaId)
  const atual = poder(e, inst.uid)
  return (
    <div className="modal" onClick={onFechar}>
      <div className="detalhe" onClick={(ev) => ev.stopPropagation()}>
        <Carta cartaId={inst.cartaId} arte={inst.arte} custo={custo(e, inst.uid)} poder={atual} verso={verso} grande />
        <h2>{c.nome}</h2>
        <p className="numeros">
          Custo {custo(e, inst.uid)} · Poder {atual}
          {atual !== c.poder && <span className="impresso"> (impresso {c.poder})</span>}
        </p>
        <p className="habilidade">{c.habilidade || 'Sem habilidade.'}</p>
        {c.frase && <p className="frase">{c.frase}</p>}
        <div className="acoes">
          {acoes?.map((a) => (
            <button key={a.rotulo} className="primario" onClick={a.onClick}>{a.rotulo}</button>
          ))}
          <button onClick={onFechar}>Fechar</button>
        </div>
      </div>
    </div>
  )
}
