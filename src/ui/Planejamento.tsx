import { useState } from 'react'
import type { ReactNode } from 'react'
import { energiaRestante, motivoInvalido, vencedor } from '../motor'
import type { Acao, Estado, Lado } from '../motor'
import { localAtivo } from '../motor/nucleo'
import { DetalheCarta } from './DetalheCarta'
import type { Alvo } from './DetalheCarta'
import { Depuracao } from './Depuracao'
import { BotoesDeSom } from './BotoesDeSom'
import { Mao } from './Mao'
import { Mesa } from './Mesa'
import { nomeLocalVisivel } from './arte'
import { ListaDeck } from './ListaDeck'
import type { Verso } from './sessao'
import { tocar } from './som'

type Props = {
  estado: Estado
  eu: Lado
  nomes: [string, string]
  versos: [Verso, Verso]
  /** jogar, mover ou desfazer; lança Error com o motivo se for inválido */
  onAcao: (a: Acao) => void
  onConfirmar: () => void
  onDesistir: () => void
  /** online: ao lado do nome do oponente, ex.: "já confirmou" */
  situacao?: string
  /** online: cada pontuação do lado do seu dono */
  placarSeparado?: boolean
  /** online: já confirmei; mostra isto no lugar dos botões */
  espera?: ReactNode
  /** online: desfaz a confirmação; só existe enquanto o oponente não confirmou */
  onReabrir?: () => void
  /** online: volta ao início sem sair da sala */
  onInicio?: () => void
}

/** Mesa e mão de quem está montando o turno. Serve ao modo local e ao online. */
export function Planejamento({ estado: e, eu, nomes, versos, onAcao, onConfirmar, onDesistir, situacao, placarSeparado, espera, onReabrir, onInicio }: Props) {
  const [selecionada, setSelecionada] = useState<string | null>(null)
  const [arrastando, setArrastando] = useState<string | null>(null)
  const [detalhe, setDetalhe] = useState<Alvo | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [menu, setMenu] = useState<'fechado' | 'aberto' | 'desistir' | 'log' | 'deck'>('fechado')
  const oponente: Lado = eu === 0 ? 1 : 0

  const avisar = (m: string) => {
    setAviso(m.charAt(0).toUpperCase() + m.slice(1))
    window.setTimeout(() => setAviso(null), 2500)
  }
  const tentar = (f: () => void) => {
    try {
      f()
      return true
    } catch (err) {
      avisar(err instanceof Error ? err.message : 'jogada inválida')
      return false
    }
  }
  const jogar = (uid: string, local: number) => {
    if (!tentar(() => onAcao({ tipo: 'jogar', jogador: eu, uid, local }))) return
    tocar('pousar')
    setSelecionada(null)
  }

  const carta = arrastando ?? selecionada
  const validos = new Set<number>()
  if (carta) {
    e.locais.forEach((_, i) => {
      if (localAtivo(e, i) && !motivoInvalido(e, { tipo: 'jogar', jogador: eu, uid: carta, local: i })) validos.add(i)
    })
  }

  const jogadas = e.jogadores[eu].jogadas
  const lider = e.turno > 1 ? vencedor(e).vencedor : null
  const placa = (l: Lado) => (lider === l ? ' ★' : '')
  const j = e.jogadores[eu]
  const o = e.jogadores[oponente]

  const koby = detalhe?.tipo === 'carta' ? e.cartas[detalhe.uid] : undefined
  const acoesDetalhe =
    koby && koby.dono === eu && koby.cartaId === 'koby' && koby.zona === 'campo'
      ? e.locais
          .map((_, i) => i)
          .filter((i) => !motivoInvalido(e, { tipo: 'mover', jogador: eu, uid: koby.uid, local: i }))
          .map((i) => ({
            rotulo: `Mover para ${nomeLocalVisivel(e, i)}`,
            onClick: () => {
              setDetalhe(null)
              tentar(() => onAcao({ tipo: 'mover', jogador: eu, uid: koby.uid, local: i }))
            },
          }))
      : undefined

  return (
    <main className="partida">
      <header className="topo">
        <span className="jogador">
          {nomes[oponente]}{placa(oponente)} <small>mão {o.mao.length} · deck {o.deck.length} · cemitério {o.descarte.length}</small>
          {situacao && <small className="situacao"> · {situacao}</small>}
        </span>
        <button className="icone" aria-label="Menu" onClick={() => setMenu('aberto')}>☰</button>
      </header>

      <Mesa
        estado={e} lado={eu} versos={versos} modo="planejando" validos={validos} placarSeparado={placarSeparado}
        onLocal={carta ? (i) => !arrastando && selecionada && jogar(selecionada, i) : undefined}
        onFaixa={(i) => setDetalhe({ tipo: 'local', local: i })}
        onCarta={(uid) => setDetalhe({ tipo: 'carta', uid })}
      />

      <div className="info">
        <span className="jogador">{nomes[eu]}{placa(eu)}</span>
        <span>Turno {e.turno}/{e.turnoFinal}</span>
        <span className="energia">⚡ {energiaRestante(e, eu)}/{j.energia}</span>
        <button className="ver-deck" onClick={() => setMenu('deck')}>deck {j.deck.length} · cemitério {j.descarte.length}</button>
      </div>

      <Mao
        estado={e} lado={eu} verso={versos[eu]} selecionada={selecionada}
        onSelecionar={setSelecionada}
        onDetalhe={(uid) => setDetalhe({ tipo: 'carta', uid })}
        onArrastar={setArrastando}
        onSoltar={(uid, local) => {
          if (local !== null) jogar(uid, local)
        }}
      />

      {espera ? (
        <div className="espera">
          <span aria-live="polite">{espera}</span>
          {onReabrir && <button onClick={onReabrir}>Desfazer</button>}
        </div>
      ) : (
        <div className="barra">
          <button disabled={jogadas.length === 0} onClick={() => tentar(() => onAcao({ tipo: 'desfazer', jogador: eu }))}>Desfazer</button>
          <button disabled={!selecionada} onClick={() => selecionada && setDetalhe({ tipo: 'carta', uid: selecionada })}>Detalhes</button>
          <button className="primario" onClick={() => tentar(() => onConfirmar())}>Confirmar turno</button>
        </div>
      )}

      {aviso && <div className="aviso" role="alert">{aviso}</div>}
      {detalhe && (
        <DetalheCarta
          key={detalhe.tipo === 'carta' ? detalhe.uid : detalhe.local} estado={e} alvo={detalhe} verso={versos[eu]} onFechar={() => setDetalhe(null)} acoes={acoesDetalhe} />
      )}
      {menu === 'aberto' && (
        <div className="modal" onClick={() => setMenu('fechado')}>
          <div className="detalhe" onClick={(ev) => ev.stopPropagation()}>
            <h2>Menu</h2>
            <BotoesDeSom />
            <div className="acoes coluna-acoes">
              <button onClick={() => setMenu('log')}>Log da partida</button>
              {onInicio && <button onClick={onInicio}>Ir para o início (a sala continua)</button>}
              <button className="perigo" onClick={() => setMenu('desistir')}>Desistir</button>
              <button onClick={() => setMenu('fechado')}>Voltar à partida</button>
            </div>
          </div>
        </div>
      )}
      {menu === 'desistir' && (
        <div className="modal">
          <div className="detalhe">
            <h2>Desistir?</h2>
            <p>{nomes[eu]} perde a partida.</p>
            <div className="acoes">
              <button className="perigo" onClick={() => { setMenu('fechado'); onDesistir() }}>Desistir</button>
              <button onClick={() => setMenu('fechado')}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
      {menu === 'deck' && <ListaDeck estado={e} lado={eu} onFechar={() => setMenu('fechado')} />}
      {menu === 'log' && <Depuracao estado={e} nomes={nomes} onFechar={() => setMenu('fechado')} />}
    </main>
  )
}
