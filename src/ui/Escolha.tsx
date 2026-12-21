import { useState } from 'react'
import { custo, poder } from '../motor'
import type { Escolha as TEscolha, Estado } from '../motor'
import { nomeLocal } from '../motor/nucleo'
import { Carta } from './Carta'
import { nomeCarta } from './arte'
import type { Verso } from './sessao'

type Props = {
  estado: Estado
  escolha: TEscolha
  nome: string
  verso: Verso
  onConfirmar: (uids: string[]) => void
}

export function Escolha({ estado: e, escolha, nome, verso, onConfirmar }: Props) {
  const [marcadas, setMarcadas] = useState<string[]>([])
  const { min, max, tipo, opcoes, origem } = escolha
  const alternar = (id: string) =>
    setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : m.length < max ? [...m, id] : m))
  const faixa = min === max ? `${max}` : `de ${min} a ${max}`
  const titulo = tipo === 'descartar' ? `Descartar ${faixa} carta(s)` : `Escolher ${faixa} alvo(s)`

  return (
    <main className="escolha">
      <p className="pequeno">{nome} · {nomeCarta(origem)}</p>
      <h1>{titulo}</h1>
      <div className="opcoes">
        {opcoes.map((id) => {
          const c = e.cartas[id]
          if (!c) {
            const local = Number(id.slice(1))
            return (
              <button key={id} className={`opcao-local ${marcadas.includes(id) ? 'marcada' : ''}`} onClick={() => alternar(id)}>
                {nomeLocal(e, local)}
              </button>
            )
          }
          return (
            <div key={id} className={`opcao ${marcadas.includes(id) ? 'marcada' : ''}`}>
              <Carta
                cartaId={c.cartaId}
                arte={c.arte}
                custo={custo(e, id)}
                poder={poder(e, id)}
                verso={verso}
                virada={c.zona !== 'mao' && !c.revelada}
                selecionada={marcadas.includes(id)}
                onClick={() => alternar(id)}
              />
            </div>
          )
        })}
      </div>
      <button className="primario grande" disabled={marcadas.length < min || marcadas.length > max} onClick={() => onConfirmar(marcadas)}>
        Confirmar ({marcadas.length})
      </button>
    </main>
  )
}
