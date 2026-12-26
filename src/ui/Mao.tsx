import { useRef, useState } from 'react'
import { custo, poder } from '../motor'
import type { Estado, Lado } from '../motor'
import { Carta } from './Carta'
import type { Verso } from './sessao'

type Props = {
  estado: Estado
  lado: Lado
  verso: Verso
  selecionada: string | null
  /** tutorial: carta que deve ser jogada */
  guiada?: string
  onSelecionar: (uid: string | null) => void
  onDetalhe: (uid: string) => void
  /** soltou a carta sobre um local (ou null se soltou fora) */
  onSoltar: (uid: string, local: number | null) => void
  /** durante o arrasto, para destacar os locais válidos */
  onArrastar: (uid: string | null) => void
}

type Arrasto = { uid: string; x: number; y: number }

const LIMIAR = 10
const PRESSAO_LONGA = 450

export function Mao({ estado: e, lado, verso, selecionada, guiada, onSelecionar, onDetalhe, onSoltar, onArrastar }: Props) {
  const usadas = new Set(e.jogadores[lado].jogadas.map((j) => j.uid))
  const mao = e.jogadores[lado].mao.filter((u) => !usadas.has(u))
  const [arrasto, setArrasto] = useState<Arrasto | null>(null)
  const gesto = useRef<{ uid: string; x: number; y: number; arrastando: boolean; longo: boolean; timer: number } | null>(null)

  const localSob = (x: number, y: number): number | null => {
    const alvo = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-local]')
    return alvo ? Number(alvo.dataset.local) : null
  }

  const aoPressionar = (ev: React.PointerEvent, uid: string) => {
    const timer = window.setTimeout(() => {
      if (gesto.current && !gesto.current.arrastando) {
        gesto.current.longo = true
        onDetalhe(uid)
      }
    }, PRESSAO_LONGA)
    gesto.current = { uid, x: ev.clientX, y: ev.clientY, arrastando: false, longo: false, timer }
  }

  const aoMover = (ev: React.PointerEvent) => {
    const g = gesto.current
    if (!g || g.longo) return
    const dx = ev.clientX - g.x
    const dy = ev.clientY - g.y
    if (!g.arrastando) {
      // toque: só a subida (ou qualquer direção com mouse) vira arrasto; o resto é rolagem da mão
      const mouse = ev.pointerType === 'mouse'
      if (Math.hypot(dx, dy) < LIMIAR) return
      window.clearTimeout(g.timer)
      if (!mouse && !(dy < 0 && Math.abs(dy) > Math.abs(dx))) return
      g.arrastando = true
      try {
        ;(ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId)
      } catch {
        /* sem captura o arrasto segue pelos eventos do elemento */
      }
      onArrastar(g.uid)
    }
    setArrasto({ uid: g.uid, x: ev.clientX, y: ev.clientY })
  }

  const aoSoltar = (ev: React.PointerEvent) => {
    const g = gesto.current
    gesto.current = null
    if (!g) return
    window.clearTimeout(g.timer)
    if (g.arrastando) {
      setArrasto(null)
      onArrastar(null)
      onSoltar(g.uid, localSob(ev.clientX, ev.clientY))
    } else if (!g.longo && ev.type === 'pointerup') {
      onSelecionar(selecionada === g.uid ? null : g.uid)
    }
  }

  const carta = (uid: string, extra?: { fantasma?: boolean }) => {
    const c = e.cartas[uid]!
    return (
      <Carta
        cartaId={c.cartaId}
        arte={c.arte}
        custo={custo(e, uid)}
        poder={poder(e, uid)}
        verso={verso}
        selecionada={!extra?.fantasma && selecionada === uid}
      />
    )
  }

  return (
    <div className="mao">
      {mao.map((uid) => (
        <div
          key={uid}
          className={`na-mao ${arrasto?.uid === uid ? 'levantada' : ''} ${guiada === uid ? 'guiado' : ''}`}
          onPointerDown={(ev) => aoPressionar(ev, uid)}
          onPointerMove={aoMover}
          onPointerUp={aoSoltar}
          onPointerCancel={aoSoltar}
          onContextMenu={(ev) => ev.preventDefault()}
        >
          {carta(uid)}
        </div>
      ))}
      {mao.length === 0 && <p className="vazio">Mão vazia</p>}
      {arrasto && (
        <div className="fantasma" style={{ left: arrasto.x, top: arrasto.y }}>
          {carta(arrasto.uid, { fantasma: true })}
        </div>
      )}
    </div>
  )
}
