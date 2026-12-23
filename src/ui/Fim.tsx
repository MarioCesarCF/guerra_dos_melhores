import { useEffect } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { nomeLocalVisivel } from './arte'
import type { Estado, Lado } from '../motor'
import { Mesa } from './Mesa'
import type { Verso } from './sessao'
import { abaixarMusica, tocar, vibrar } from './som'

type Props = {
  estado: Estado
  nomes: [string, string]
  versos: [Verso, Verso]
  /** quem fica embaixo na mesa */
  lado: Lado
  /** online: cada pontuação do lado do seu dono */
  placarSeparado?: boolean
  /** botões */
  children: ReactNode
}

function resumo(e: Estado, nomes: [string, string]): string {
  const r = e.resultado!
  if (r.vencedor === null) return 'Empate!'
  return r.motivo === 'desistencia' ? `${nomes[r.vencedor]} venceu (o outro desistiu)` : `${nomes[r.vencedor]} venceu!`
}

const CORES = ['#fca311', '#dc2626', '#1d4ed8', '#15803d', '#f5f5f5']

function Confete() {
  return (
    <div className="confete" aria-hidden>
      {Array.from({ length: 40 }, (_, k) => (
        <i
          key={k}
          style={{
            left: `${(k * 37) % 100}%`, background: CORES[k % CORES.length],
            animationDelay: `${(k * 53) % 1400}ms`, animationDuration: `${2200 + ((k * 71) % 1300)}ms`,
            '--giro': `${360 + ((k * 97) % 540)}deg`,
          } as CSSProperties}
        />
      ))}
    </div>
  )
}

export function Fim({ estado: e, nomes, versos, lado, placarSeparado, children }: Props) {
  const r = e.resultado!
  // online, quem perdeu vê a derrota; no mesmo celular a festa é de quem venceu
  const som = r.vencedor === null ? 'empate' : placarSeparado && r.vencedor !== lado ? 'derrota' : 'vitoria'
  useEffect(() => {
    abaixarMusica(2.5)
    tocar(som)
    vibrar([120, 60, 200])
  }, [som])

  const [a, b] = r.totais.reduce(([x, y], [p, q]) => [x + p, y + q], [0, 0])
  return (
    <main className="fim">
      {som === 'vitoria' && <Confete />}
      <h1 className={`resumo ${som}`}>{resumo(e, nomes)}</h1>
      <table className="resultado">
        <thead>
          <tr><th>Local</th><th>{nomes[0]}</th><th>{nomes[1]}</th></tr>
        </thead>
        <tbody>
          {e.locais.map((l, i) =>
            l.removido ? null : (
              <tr key={i}>
                <td>{nomeLocalVisivel(e, i)}</td>
                <td className={r.totais[i]![0] > r.totais[i]![1] ? 'lidera' : ''}>{r.totais[i]![0]}</td>
                <td className={r.totais[i]![1] > r.totais[i]![0] ? 'lidera' : ''}>{r.totais[i]![1]}</td>
              </tr>
            ),
          )}
          <tr className="soma"><td>Total</td><td>{a}</td><td>{b}</td></tr>
        </tbody>
      </table>
      <Mesa estado={e} lado={lado} versos={versos} modo="publico" placarSeparado={placarSeparado} />
      <div className="acoes">{children}</div>
    </main>
  )
}
