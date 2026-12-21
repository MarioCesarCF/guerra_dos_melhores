import type { Verso } from './sessao'
import { nomeCarta, poderImpresso, urlCarta, urlVerso } from './arte'

type Props = {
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
  onClick?: () => void
}

export function Carta({ cartaId, arte = 0, custo, poder, virada, verso, selecionada, destaque, pendente, grande, onClick }: Props) {
  const classe = ['carta', virada && 'virada', selecionada && 'selecionada', destaque && 'destaque', pendente && 'pendente', grande && 'grande']
    .filter(Boolean)
    .join(' ')
  if (virada) {
    return (
      <div className={classe} onClick={onClick} role={onClick ? 'button' : undefined}>
        <img src={urlVerso(verso)} alt="Carta virada" draggable={false} />
      </div>
    )
  }
  const base = poderImpresso(cartaId)
  const tom = poder > base ? 'sobe' : poder < base ? 'desce' : ''
  return (
    <div className={classe} onClick={onClick} role={onClick ? 'button' : undefined}>
      <img src={urlCarta(cartaId, arte)} alt={nomeCarta(cartaId)} draggable={false} />
      <span className="custo">{custo}</span>
      <span className={`poder ${tom}`}>{poder}</span>
      <span className="nome">{nomeCarta(cartaId)}</span>
    </div>
  )
}
