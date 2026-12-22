import { useEffect, useState } from 'react'
import { esquecerSala, lerSalaSalva, salvarSala } from '../../online/armazenamento'
import { conectar } from '../../online/firebase'
import type { Conexao } from '../../online/firebase'
import { abandonar } from '../../online/salas'
import { Entrada } from './Entrada'
import { PartidaOnline } from './PartidaOnline'

type Props = {
  /** código que veio no link */
  convite: string | null
  onInicio: () => void
}

/** Raiz do online. Carregada sob demanda, junto com o Firebase. */
export default function Online({ convite: conviteInicial, onInicio }: Props) {
  const [conexao, setConexao] = useState<Conexao | null>(null)
  const [falhou, setFalhou] = useState(false)
  const [tentativa, setTentativa] = useState(0)
  const [codigo, setCodigo] = useState(() => lerSalaSalva()?.codigo ?? null)
  const [convite, setConvite] = useState(conviteInicial)

  useEffect(() => {
    let vale = true
    conectar().then(
      (c) => vale && setConexao(c),
      () => vale && setFalhou(true),
    )
    return () => {
      vale = false
    }
  }, [tentativa])

  const abrir = (novo: string) => {
    salvarSala({ codigo: novo, local: null })
    setConvite(null)
    setCodigo(novo)
  }
  const esquecer = () => {
    esquecerSala()
    setCodigo(null)
  }
  /** Sai da sala atual; se estiver sem internet, a limpeza de 24 h apaga depois. */
  const largar = () => {
    if (conexao && codigo) abandonar(conexao, codigo).catch(() => {})
    esquecer()
  }

  if (falhou) {
    return (
      <main className="privacidade">
        <h1>Sem conexão</h1>
        <p>O modo online precisa de internet.</p>
        <button className="primario grande" onClick={() => { setFalhou(false); setTentativa(tentativa + 1) }}>Tentar de novo</button>
        <button onClick={onInicio}>Voltar</button>
      </main>
    )
  }
  if (codigo && convite && convite !== codigo) {
    return (
      <main className="privacidade">
        <h1>Você já está em uma sala</h1>
        <p>Para aceitar o convite da sala {convite}, saia da sala {codigo}. Se a partida não acabou, conta como desistência.</p>
        <button className="primario grande" onClick={() => setConvite(null)}>Voltar para a sala {codigo}</button>
        <button className="perigo" disabled={!conexao} onClick={largar}>Sair e aceitar o convite</button>
      </main>
    )
  }
  if (!codigo) return <Entrada conexao={conexao} convite={convite} onSala={abrir} onVoltar={onInicio} />
  if (!conexao) {
    return (
      <main className="privacidade">
        <h1>Conectando…</h1>
        <button onClick={onInicio}>Voltar</button>
      </main>
    )
  }
  return (
    <PartidaOnline
      key={codigo} conexao={conexao} codigo={codigo} onInicio={onInicio} onPerdida={esquecer}
      onSair={() => {
        largar()
        onInicio()
      }}
    />
  )
}
