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
  placarSeparado?: boolean
  onFim: () => void
}

const INTRO_MS = 1500
const REVELAR_MS = 1000
const EFEITO_MS = 750

/** Anima os instantâneos do motor em sequência; quadros sem evento novo são pulados. */
export function Revelacao({ antes, quadros, lado, nomes, versos, placarSeparado, onFim }: Props) {
  const passos = useMemo(() => {
    const todos = [antes, ...quadros]
    return quadros
      .map((q, k) => ({ estado: q, novos: q.log.slice(todos[k]!.log.length) }))
      .filter((p, k, lista) => k === 0 || p.novos.length > 0 || k === lista.length - 1)
  }, [antes, quadros])

  const [i, setI] = useState(0)
  const ultimo = i >= passos.length - 1
  // o 1º quadro é a mesa com as cartas viradas: vale um aviso antes de revelar (só no fim de turno)
  const intro = i === 0 && !antes.aguardando && passos.length > 1

  useEffect(() => {
    if (ultimo) return
    const novos = passos[i]?.novos ?? []
    const espera = i === 0 && intro ? INTRO_MS : novos.some((ev) => ev.t === 'revelou' || ev.t === 'ocultou') ? REVELAR_MS : EFEITO_MS
    const t = window.setTimeout(() => setI((n) => n + 1), espera)
    return () => window.clearTimeout(t)
  }, [i, ultimo, intro, passos])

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
      <Mesa estado={passo.estado} lado={lado} versos={versos} modo="publico" destaque={destaque} placarSeparado={placarSeparado} />
      <div className="narracao" aria-live="polite">
        {intro && (
          <>
            <p className="titulo-revelacao">Hora da revelação!</p>
            <p>{nomes[passo.estado.prioridade]} revela primeiro</p>
          </>
        )}
        {frases.map((f, k) => <p key={k}>{f}</p>)}
      </div>
      {ultimo && <button className="primario grande rodape" onClick={onFim}>Continuar</button>}
    </main>
  )
}
