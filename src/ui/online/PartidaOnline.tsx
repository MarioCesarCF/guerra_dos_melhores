import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { cartasDo, deckSorteado } from '../../dados/decks'
import type { Estado, Lado } from '../../motor'
import type { Conexao } from '../../online/firebase'
import { desfazerAcao, desistir, encerrar, enviarAcao, pedirRevanche } from '../../online/salas'
import { confirmar, depoisDaRevelacao, enquantoEnvia, escolher, planejar, reabrir, ver } from '../../online/sessao'
import type { Revanche, Visao } from '../../online/sessao'
import type { MotivoEncerramento } from '../../online/tipos'
import { antesDaAbertura } from '../animacoes'
import { Escolha } from '../Escolha'
import { Fim } from '../Fim'
import { Planejamento } from '../Planejamento'
import { Revelacao } from '../Revelacao'
import type { Verso } from '../sessao'
import { tocar } from '../som'
import { Lobby } from './Lobby'
import { useSala } from './useSala'

type Props = {
  conexao: Conexao
  codigo: string
  /** volta ao início; a sala continua */
  onInicio: () => void
  /** sai da sala de vez */
  onSair: () => void
  /** a sala não existe mais */
  onPerdida: () => void
}

const MOTIVOS: Record<Extract<Visao, { fase: 'encerrada' }>['motivo'], string> = {
  ausencia: 'Um dos jogadores ficou muito tempo fora.',
  versao: 'O jogo foi atualizado no meio da partida.',
  'desistencia-dupla': 'Os dois desistiram ao mesmo tempo.',
}

/** Toca quando o oponente confirma e só falta você. */
function AvisoSonoro({ confirmou }: { confirmou: boolean }) {
  useEffect(() => {
    if (confirmou) tocar('aviso')
  }, [confirmou])
  return null
}

/** O 1º local virando. O roteiro fica congelado: a sala muda enquanto ele passa. */
function Abertura({ estado, ...resto }: { estado: Estado; lado: Lado; nomes: [string, string]; versos: [Verso, Verso]; onFim: () => void }) {
  const [roteiro] = useState(() => ({ antes: antesDaAbertura(estado), quadros: [estado] }))
  return <Revelacao {...roteiro} {...resto} placarSeparado />
}

export function PartidaOnline({ conexao: c, codigo, onInicio, onSair, onPerdida }: Props) {
  const viva = useSala(c, codigo)
  const [erro, setErro] = useState<string | null>(null)
  /** última partida cuja abertura já passou */
  const [aberta, setAberta] = useState(0)
  /** confirmação que ainda não chegou ao servidor */
  const [enviando, setEnviando] = useState<{ partida: number; passo: number } | null>(null)

  if (viva.situacao === 'carregando') {
    return (
      <main className="privacidade">
        <h1>Conectando…</h1>
        <p>Sala {codigo}</p>
        <button onClick={onInicio}>Voltar</button>
      </main>
    )
  }
  if (viva.situacao === 'inexistente') {
    return (
      <main className="privacidade">
        <h1>A sala acabou</h1>
        <p>A sala {codigo} não existe mais.</p>
        <button className="primario grande" onClick={onPerdida}>Voltar</button>
      </main>
    )
  }

  const { sala, eu, local, mudarLocal, conectado, oponente } = viva
  const v = ver(enviando ? enquantoEnvia(sala, eu, enviando) : sala, eu, local, __VERSAO_MOTOR__)
  if (v.fase === 'lobby') return <Lobby codigo={codigo} onCancelar={onSair} onInicio={onInicio} />

  const deles = v.nomes[eu === 0 ? 1 : 0]
  const gravar = (p: Promise<void>, recusa = 'O servidor recusou a ação. Volte ao início e abra a sala de novo.') => {
    setErro(null)
    return p.catch(() => setErro(recusa))
  }
  const confirmarTurno = () => {
    const envio = confirmar(v)
    setEnviando(envio)
    void gravar(enviarAcao(c, codigo, eu, envio)).finally(() => setEnviando(null))
  }
  const fechar = (motivo: MotivoEncerramento) => gravar(encerrar(c, codigo, eu, v.partida, motivo))
  const finais = (r: Revanche) => (
    <>
      {r === 'indisponivel' ? <p>{deles} saiu da sala.</p> : (
        <button
          className="primario" disabled={r === 'eu'}
          onClick={() => gravar(pedirRevanche(c, codigo, eu, v.partida, cartasDo(deckSorteado())))}
        >
          {r === 'eu' ? `Esperando ${deles}…` : r === 'oponente' ? `Aceitar revanche de ${deles}` : 'Revanche'}
        </button>
      )}
      <button onClick={onSair}>Sair da sala</button>
    </>
  )

  const tela = (): ReactNode => {
    if (v.fase === 'planejando' && v.passo === 1 && aberta !== v.partida && v.estado.jogadores[eu].jogadas.length === 0) {
      return (
        <Abertura key={`abertura-${v.partida}`} estado={v.estado} lado={eu} nomes={v.nomes} versos={v.versos} onFim={() => setAberta(v.partida)} />
      )
    }
    switch (v.fase) {
      case 'incompativel':
        return (
          <main className="privacidade">
            <h1>Versões diferentes</h1>
            <p>Os dois celulares precisam da mesma versão do jogo. Feche e abra o app nos dois.</p>
            <button className="primario grande" onClick={() => location.reload()}>Tentar de novo</button>
            <button onClick={() => fechar('versao')}>Encerrar sem resultado</button>
            <button onClick={onInicio}>Ir para o início</button>
          </main>
        )
      case 'encerrada':
        return (
          <main className="privacidade">
            <h1>Partida encerrada</h1>
            <p>{MOTIVOS[v.motivo]} Ela não conta como vitória nem derrota.</p>
            <div className="acoes">{finais(v.revanche)}</div>
          </main>
        )
      case 'fim':
        return <Fim estado={v.estado} nomes={v.nomes} versos={v.versos} lado={eu} placarSeparado>{finais(v.revanche)}</Fim>
      case 'revelando':
        return (
          <Revelacao
            key={`${v.partida}-${v.passo}`} antes={v.antes} quadros={v.quadros} lado={eu} nomes={v.nomes} versos={v.versos}
            placarSeparado
            onFim={() => mudarLocal(depoisDaRevelacao(v, local))}
          />
        )
      case 'escolhendo':
        return (
          <Escolha
            key={`${v.partida}-${v.passo}`} estado={v.estado} escolha={v.estado.aguardando!} nome={v.nomes[eu]} verso={v.versos[eu]}
            onConfirmar={(uids) => gravar(enviarAcao(c, codigo, eu, escolher(v, uids)))}
          />
        )
      case 'planejando':
      case 'aguardando':
        return (
          <Planejamento
            estado={v.estado} eu={eu} nomes={v.nomes} versos={v.versos} placarSeparado
            situacao={v.fase === 'planejando' && v.oponenteConfirmou ? 'já confirmou' : undefined}
            espera={
              v.fase === 'planejando' ? undefined : v.motivo === 'turno' ? `Turno confirmado. Aguardando ${deles}…` : `${deles} está escolhendo…`
            }
            onReabrir={
              v.fase === 'aguardando' && v.motivo === 'turno' && !enviando
                ? () => {
                    mudarLocal(reabrir(v, local))
                    void gravar(desfazerAcao(c, codigo, eu, v.partida, v.passo), `Não deu para desfazer: ${deles} já confirmou.`)
                  }
                : undefined
            }
            onAcao={(a) => mudarLocal(planejar(v, local, a))}
            onConfirmar={confirmarTurno}
            onDesistir={() => gravar(desistir(c, codigo, eu, v.partida))}
            onInicio={onInicio}
          />
        )
    }
  }

  const jogando = v.fase === 'planejando' || v.fase === 'aguardando' || v.fase === 'escolhendo'
  return (
    <div className="online">
      <AvisoSonoro confirmou={v.fase === 'planejando' && v.oponenteConfirmou} />
      {!conectado ? (
        <div className="faixa-conexao" role="status">Sem conexão. Reconectando…</div>
      ) : jogando && oponente !== 'presente' ? (
        <div className="faixa-conexao" role="status">
          {deles} perdeu a conexão.
          {oponente === 'pode-encerrar'
            ? <button onClick={() => fechar('ausencia')}>Encerrar sem resultado</button>
            : ' Se passar de 5 minutos, você pode encerrar.'}
        </div>
      ) : null}
      {erro && <div className="faixa-conexao erro" role="alert">{erro}</div>}
      <div className="tela">{tela()}</div>
    </div>
  )
}
