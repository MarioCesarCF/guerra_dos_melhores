import { explicacoesDe } from '../dados/explicacoes'
import { carta } from '../motor/dados'
import { nomeCarta, urlCarta } from './arte'

/** Habilidade, frase e "Como funciona" (do regras.md) de uma carta ou local. */
export function TextoCarta({ cartaId, aberto = false }: { cartaId: string; aberto?: boolean }) {
  const c = carta(cartaId)
  const explicacoes = explicacoesDe(cartaId)
  return (
    <>
      <p className="habilidade">{c.habilidade || (c.tipo === 'local' ? 'Sem efeito.' : 'Sem habilidade.')}</p>
      {c.frase && <p className="frase">{c.frase}</p>}
      {explicacoes.length > 0 && (
        <details key={cartaId} className="como-funciona" open={aberto}>
          <summary>Como funciona</summary>
          {explicacoes.map((e) => (
            <p key={`${e.caso}${e.texto}`}>{e.caso && <b>{e.caso}: </b>}{e.texto}</p>
          ))}
        </details>
      )}
    </>
  )
}

type PropsCriadas = {
  /** a carta aberta e as que ela cria, menos a que está na frente */
  ids: string[]
  principal: string
  onTrazer: (id: string) => void
}

/** Botões que trazem para a frente as cartas criadas, ou voltam para a carta que cria. */
export function CartasCriadas({ ids, principal, onTrazer }: PropsCriadas) {
  if (!ids.length) return null
  return (
    <div className="criadas">
      {ids.map((id) => {
        const o = carta(id)
        return (
          <button key={id} onClick={() => onTrazer(id)}>
            <img src={urlCarta(id)} alt="" />
            <span>
              {id === principal ? `Voltar para ${nomeCarta(id)}` : `Cria ${nomeCarta(id)}`}
              {o.tipo !== 'local' && id !== principal && (
                <small>Custo {o.custo} · Poder {o.poder} · {o.habilidade || 'Sem habilidade.'}</small>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
