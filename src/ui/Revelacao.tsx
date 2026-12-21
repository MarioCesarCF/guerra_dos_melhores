import { useEffect, useMemo, useState } from 'react'
import type { Estado, Lado } from '../motor'
import { descrever, uidDoEvento } from './eventos'
import { Mesa } from './Mesa'
import type { Verso } from './sessao'

type Props = {
  antes: Estado
  quadros: Estado[]
  lado: Lado
  nomes: [string, string]
  versos: [Verso, Verso]
  onFim: () => void
}

const PASSO_MS = 750

/** Anima os instantâneos do motor em sequência; quadros sem evento novo são pulados. */
export function Revelacao({ antes, quadros, lado, nomes, versos, onFim }: Props) {
  const passos = useMemo(() => {
    const todos = [antes, ...quadros]
    return quadros
      .map((q, k) => ({ estado: q, novos: q.log.slice(todos[k]!.log.length) }))
      .filter((p, k, lista) => p.novos.length > 0 || k === lista.length - 1)
  }, [antes, quadros])

  const [i, setI] = useState(0)
  const ultimo = i >= passos.length - 1

  useEffect(() => {
    if (ultimo) return
    const t = window.setTimeout(() => setI((n) => n + 1), PASSO_MS)
    return () => window.clearTimeout(t)
  }, [i, ultimo])

  const passo = passos[i]
  if (!passo) return null
  const frases = passo.novos.map((ev) => descrever(passo.estado, ev, nomes)).filter((f): f is string => !!f)
  const destaque = new Set(passo.novos.map(uidDoEvento).filter((u): u is string => !!u))

  return (
    <main className="partida">
      <header className="topo">
        <strong>Revelação · turno {Math.min(passo.estado.turno, passo.estado.turnoFinal)}</strong>
        <button onClick={onFim}>Pular</button>
      </header>
      <Mesa estado={passo.estado} lado={lado} versos={versos} modo="publico" destaque={destaque} />
      <div className="narracao" aria-live="polite">
        {frases.map((f, k) => <p key={k}>{f}</p>)}
      </div>
      {ultimo && <button className="primario grande rodape" onClick={onFim}>Continuar</button>}
    </main>
  )
}
