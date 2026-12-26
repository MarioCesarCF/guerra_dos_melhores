import { useState } from 'react'
import { custo, poder } from '../motor'
import { carta, cartaDeJogo } from '../motor/dados'
import type { Estado } from '../motor'
import { Carta } from './Carta'
import type { Verso } from './sessao'
import { nomeCarta, urlCarta, urlVersoLocal } from './arte'
import { criadasPor } from './criadas'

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
  /** carta criada que o jogador trouxe para a frente; null = a própria carta */
  const [criada, setCriada] = useState<string | null>(null)

  if (alvo.tipo === 'local' && !e.locais[alvo.local]!.revelado) {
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

  const inst = alvo.tipo === 'carta' ? e.cartas[alvo.uid]! : null
  const principal = inst ? inst.cartaId : e.locais[(alvo as { local: number }).local]!.cartaId
  const frente = criada ?? principal
  const c = carta(frente)
  const outras = [principal, ...criadasPor(principal)].filter((id) => id !== frente)

  /** a carta que está na mesa mostra os valores de agora; as criadas, os impressos */
  const desenhar = (id: string) => {
    const naMesa = inst && id === principal
    return (
      <Carta
        cartaId={id} arte={naMesa ? inst.arte : 0} verso={verso} grande
        custo={naMesa ? custo(e, inst.uid) : cartaDeJogo(id).custo}
        poder={naMesa ? poder(e, inst.uid) : cartaDeJogo(id).poder}
      />
    )
  }
  const trazer = (id: string) => setCriada(id === principal ? null : id)
  const atual = inst && !criada ? poder(e, inst.uid) : null

  return (
    <div className="modal" onClick={onFechar}>
      <div className="detalhe" onClick={(ev) => ev.stopPropagation()}>
        {c.tipo === 'local' ? (
          <img className="detalhe-local" src={urlCarta(frente)} alt={c.nome} />
        ) : (
          <div className={`leque ${!inst || !outras.length ? '' : outras.length === 1 ? 'com-uma' : 'com-duas'}`}>
            {inst && outras.map((id) => (
              <button key={id} className="atras" aria-label={`Ver ${nomeCarta(id)}`} onClick={() => trazer(id)}>{desenhar(id)}</button>
            ))}
            {desenhar(frente)}
          </div>
        )}
        <h2>{c.nome}</h2>
        {c.tipo !== 'local' && (
          <p className="numeros">
            Custo {atual === null ? c.custo : custo(e, inst!.uid)} · Poder {atual ?? c.poder}
            {atual !== null && atual !== c.poder && <span className="impresso"> (impresso {c.poder})</span>}
          </p>
        )}
        <p className="habilidade">{c.habilidade || (c.tipo === 'local' ? 'Sem efeito.' : 'Sem habilidade.')}</p>
        {c.frase && <p className="frase">{c.frase}</p>}
        {outras.length > 0 && (
          <div className="criadas">
            {outras.map((id) => {
              const o = carta(id)
              return (
                <button key={id} onClick={() => trazer(id)}>
                  <img src={urlCarta(id)} alt="" />
                  <span>
                    {id === principal ? `Voltar para ${o.nome}` : `Cria ${o.nome}`}
                    {o.tipo !== 'local' && id !== principal && (
                      <small>Custo {o.custo} · Poder {o.poder} · {o.habilidade || 'Sem habilidade.'}</small>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        )}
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
