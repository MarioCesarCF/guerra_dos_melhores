import { nomeLocal } from '../motor/nucleo'
import type { Estado } from '../motor'
import { Mesa } from './Mesa'
import type { Sessao } from './sessao'

type Props = { sessao: Sessao; onRevanche: () => void; onMenu: () => void }

function resumo(e: Estado, nomes: [string, string]): string {
  const r = e.resultado!
  if (r.vencedor === null) return 'Empate!'
  return r.motivo === 'desistencia' ? `${nomes[r.vencedor]} venceu (o outro desistiu)` : `${nomes[r.vencedor]} venceu!`
}

export function Fim({ sessao: s, onRevanche, onMenu }: Props) {
  const e = s.estado
  const r = e.resultado!
  const [a, b] = r.totais.reduce(([x, y], [p, q]) => [x + p, y + q], [0, 0])
  return (
    <main className="fim">
      <h1>{resumo(e, s.nomes)}</h1>
      <table className="resultado">
        <thead>
          <tr><th>Local</th><th>{s.nomes[0]}</th><th>{s.nomes[1]}</th></tr>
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
      <Mesa estado={e} lado={0} versos={s.versos} modo="publico" />
      <div className="acoes">
        <button className="primario" onClick={onRevanche}>Revanche</button>
        <button onClick={onMenu}>Menu</button>
      </div>
    </main>
  )
}
