import { useEffect, useMemo, useState } from 'react'
import type { Estado, Lado } from '../motor'
import { montarPassos, sonsDoPasso } from './animacoes'
import { descrever, uidDoEvento } from './eventos'
import { Mesa } from './Mesa'
import type { Verso } from './sessao'
import { calar, tocar, vibrar } from './som'

type Props = {
  antes: Estado
  quadros: Estado[]
  lado: Lado
  nomes: [string, string]
  versos: [Verso, Verso]
  placarSeparado?: boolean
  onFim: () => void
}

/** Anima os instantâneos do motor em sequência, com o som de cada acontecimento. */
export function Revelacao({ antes, quadros, lado, nomes, versos, placarSeparado, onFim }: Props) {
  const passos = useMemo(() => montarPassos(antes, quadros), [antes, quadros])
  const [i, setI] = useState(0)
  const ultimo = i >= passos.length - 1
  const passo = passos[i]

  useEffect(() => {
    if (!passo) return
    for (const { som, em } of sonsDoPasso(passo.novos, passo.anim.atraso)) tocar(som, em)
    if (passo.novos.some((ev) => ev.t === 'destruiu')) vibrar(80)
    if (ultimo) return
    const t = window.setTimeout(() => setI((n) => n + 1), passo.ms)
    return () => window.clearTimeout(t)
  }, [passo, ultimo])

  if (!passo) return null
  const frases = passo.novos
    // quem se transformou já tem o nome novo no estado final
    .map((ev) => descrever(ev.t === 'transformou' ? passo.anim.antes : passo.estado, ev, nomes))
    .filter((f): f is string => !!f)
  const destaque = new Set(passo.novos.map(uidDoEvento).filter((u): u is string => !!u))
  const turno = passo.novos.find((ev) => ev.t === 'turno')

  return (
    <main className="partida">
      <header className="topo">
        <strong>Revelação · turno {Math.min(passo.estado.turno, passo.estado.turnoFinal)}</strong>
        <button onClick={() => { calar(); onFim() }}>Pular</button>
      </header>
      <Mesa
        estado={passo.estado} lado={lado} versos={versos} modo="publico" destaque={destaque}
        placarSeparado={placarSeparado} anim={passo.anim}
      />
      {turno && <div key={i} className="faixa-turno" aria-hidden>Turno {turno.turno}</div>}
      {passo.intro && <div key={i} className="faixa-turno abertura" aria-hidden>Hora da revelação!</div>}
      <div className="narracao" aria-live="polite">
        {passo.intro && (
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
