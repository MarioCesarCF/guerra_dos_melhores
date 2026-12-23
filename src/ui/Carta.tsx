import type { Verso } from './sessao'
import { nomeCarta, poderImpresso, urlCarta, urlVerso } from './arte'

type Props = {
  /** marca o elemento para a animação da mesa */
  uid?: string
  cartaId: string
  arte?: number
  custo: number
  poder: number
  /** mostra o verso (carta ainda não revelada, oculta ou mão do oponente) */
  virada?: boolean
  verso: Verso
  selecionada?: boolean
  destaque?: boolean
  pendente?: boolean
  grande?: boolean
  /** imagem da face antiga, que some no meio do giro */
  cobertura?: string
  /** quanto o Poder mudou neste passo */
  delta?: number
  onClick?: () => void
}

export function Carta({ uid, cartaId, arte = 0, custo, poder, virada, verso, selecionada, destaque, pendente, grande, cobertura, delta, onClick }: Props) {
  const classe = ['carta', virada && 'virada', selecionada && 'selecionada', destaque && 'destaque', pendente && 'pendente', grande && 'grande']
    .filter(Boolean)
    .join(' ')
  if (virada) {
    return (
      <div className={classe} data-uid={uid} onClick={onClick} role={onClick ? 'button' : undefined}>
        <img src={urlVerso(verso)} alt="Carta virada" draggable={false} />
      </div>
    )
  }
  const base = poderImpresso(cartaId)
  const tom = poder > base ? 'sobe' : poder < base ? 'desce' : ''
  return (
    <div className={classe} data-uid={uid} onClick={onClick} role={onClick ? 'button' : undefined}>
      <img src={urlCarta(cartaId, arte)} alt={nomeCarta(cartaId)} draggable={false} />
      <span className="custo">{custo}</span>
      <span className={`poder ${tom}`}>{poder}</span>
      <span className="nome">{nomeCarta(cartaId)}</span>
      {cobertura && <img className="cobertura" src={cobertura} alt="" draggable={false} />}
      {!!delta && <span className={`delta ${delta > 0 ? 'sobe' : 'desce'}`} aria-hidden>{delta > 0 ? `+${delta}` : delta}</span>}
    </div>
  )
}
