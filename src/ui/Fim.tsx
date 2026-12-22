import type { ReactNode } from 'react'
import { nomeLocal } from '../motor/nucleo'
import type { Estado, Lado } from '../motor'
import { Mesa } from './Mesa'
import type { Verso } from './sessao'

type Props = {
  estado: Estado
  nomes: [string, string]
  versos: [Verso, Verso]
  /** quem fica embaixo na mesa */
  lado: Lado
  /** botões */
  children: ReactNode
}

function resumo(e: Estado, nomes: [string, string]): string {
  const r = e.resultado!
  if (r.vencedor === null) return 'Empate!'
  return r.motivo === 'desistencia' ? `${nomes[r.vencedor]} venceu (o outro desistiu)` : `${nomes[r.vencedor]} venceu!`
}

export function Fim({ estado: e, nomes, versos, lado, children }: Props) {
  const r = e.resultado!
  const [a, b] = r.totais.reduce(([x, y], [p, q]) => [x + p, y + q], [0, 0])
  return (
    <main className="fim">
      <h1>{resumo(e, nomes)}</h1>
      <table className="resultado">
        <thead>
          <tr><th>Local</th><th>{nomes[0]}</th><th>{nomes[1]}</th></tr>
        </thead>
        <tbody>
          {e.locais.map((l, i) =>
            l.removido ? null : (
              <tr key={i}>
                <td>{nomeLocal(e, i)}</td>
                <td className={r.totais[i]![0] > r.totais[i]![1] ? 'lidera' : ''}>{r.totais[i]![0]}</td>
                <td className={r.totais[i]![1] > r.totais[i]![0] ? 'lidera' : ''}>{r.totais[i]![1]}</td>
              </tr>
            ),
          )}
          <tr className="soma"><td>Total</td><td>{a}</td><td>{b}</td></tr>
        </tbody>
      </table>
      <Mesa estado={e} lado={lado} versos={versos} modo="publico" />
      <div className="acoes">{children}</div>
    </main>
  )
}
