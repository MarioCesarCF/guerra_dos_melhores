// Liga a sala do banco ao aparelho: observa mudanças, mantém a presença e guarda o rascunho.
import { useEffect, useState } from 'react'
import { lerSalaSalva, salvarSala } from '../../online/armazenamento'
import type { Conexao } from '../../online/firebase'
import { manterPresenca, observarDiferenca, reconectarAoVoltar } from '../../online/presenca'
import { observarSala } from '../../online/salas'
import { ajustarLocal, ausencia, meuLado, retomarLocal } from '../../online/sessao'
import type { Ausencia, Local } from '../../online/sessao'
import type { Sala } from '../../online/tipos'
import type { Lado } from '../../motor'

export type SalaViva =
  | { situacao: 'carregando' }
  /** apagada, ou este aparelho não participa dela */
  | { situacao: 'inexistente' }
  | {
      situacao: 'aberta'
      sala: Sala
      eu: Lado
      local: Local
      mudarLocal: (l: Local) => void
      conectado: boolean
      oponente: Ausencia
    }

export function useSala(c: Conexao, codigo: string): SalaViva {
  const [sala, setSala] = useState<Sala | null | undefined>(undefined)
  const [local, setLocal] = useState<Local | null>(null)
  const [conectado, setConectado] = useState(true)
  const [diferenca, setDiferenca] = useState(0)
  const [agora, setAgora] = useState(() => Date.now())

  useEffect(
    () =>
      observarSala(c, codigo, (s) => {
        setSala(s)
        if (!s) return
        const salva = lerSalaSalva()
        setLocal((l) => l ?? retomarLocal(s, salva?.codigo === codigo ? salva.local : null, __VERSAO_MOTOR__))
      }),
    [c, codigo],
  )

  const eu = sala ? meuLado(sala, c.uid) : null
  useEffect(() => {
    if (eu === null) return
    const parar = manterPresenca(c, codigo, eu, setConectado)
    return () => void parar()
  }, [c, codigo, eu])

  useEffect(() => reconectarAoVoltar(c), [c])
  useEffect(() => observarDiferenca(c, setDiferenca), [c])
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 5000)
    return () => window.clearInterval(t)
  }, [])

  if (sala === undefined) return { situacao: 'carregando' }
  if (sala === null || eu === null || !local) return { situacao: 'inexistente' }
  return {
    situacao: 'aberta',
    sala,
    eu,
    local: ajustarLocal(sala, local),
    mudarLocal: (l) => {
      setLocal(l)
      salvarSala({ codigo, local: l })
    },
    conectado,
    oponente: ausencia(sala, eu, agora + diferenca),
  }
}
