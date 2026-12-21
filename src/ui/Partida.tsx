import { useState } from 'react'
import { energiaRestante, motivoInvalido, vencedor } from '../motor'
import type { Lado } from '../motor'
import { nomeLocal, localAtivo } from '../motor/nucleo'
import { DetalheCarta } from './DetalheCarta'
import type { Alvo } from './DetalheCarta'
import { Depuracao } from './Depuracao'
import { Escolha } from './Escolha'
import { Fim } from './Fim'
import { Mao } from './Mao'
import { Mesa } from './Mesa'
import { Privacidade } from './Privacidade'
import { Revelacao } from './Revelacao'
import { confirmar, continuar, depoisDaRevelacao, desistir, escolher, planejar } from './sessao'
import type { Sessao } from './sessao'

type Props = {
  sessao: Sessao
  onSessao: (s: Sessao) => void
  onRevanche: () => void
  onMenu: () => void
}

export function Partida({ sessao: s, onSessao, onRevanche, onMenu }: Props) {
  const [selecionada, setSelecionada] = useState<string | null>(null)
  const [arrastando, setArrastando] = useState<string | null>(null)
  const [detalhe, setDetalhe] = useState<Alvo | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [menu, setMenu] = useState<'fechado' | 'aberto' | 'desistir' | 'log'>('fechado')

  const e = s.estado
  const eu: Lado = s.lado
  const oponente: Lado = eu === 0 ? 1 : 0

  if (s.fase === 'privacidade') {
    return <Privacidade nome={s.nomes[s.lado]} depois={s.depois} onContinuar={() => onSessao(continuar(s))} />
  }
  if (s.fase === 'fim') return <Fim sessao={s} onRevanche={onRevanche} onMenu={onMenu} />
  if (s.fase === 'revelando' && s.antes) {
    return (
      <Revelacao
        antes={s.antes} quadros={s.quadros} lado={eu} nomes={s.nomes} versos={s.versos}
        onFim={() => onSessao(depoisDaRevelacao(s))}
      />
    )
  }
  if (s.fase === 'escolhendo' && e.aguardando) {
    return (
      <Escolha
        estado={e} escolha={e.aguardando} nome={s.nomes[e.aguardando.jogador]} verso={s.versos[e.aguardando.jogador]}
        onConfirmar={(uids) => onSessao(escolher(s, uids))}
      />
    )
  }

  // ---------- planejamento ----------
  const avisar = (m: string) => {
    setAviso(m.charAt(0).toUpperCase() + m.slice(1))
    window.setTimeout(() => setAviso(null), 2500)
  }
  const tentar = (f: () => Sessao) => {
    try {
      onSessao(f())
      return true
    } catch (err) {
      avisar(err instanceof Error ? err.message : 'jogada inválida')
      return false
    }
  }
  const jogar = (uid: string, local: number) => {
    if (tentar(() => planejar(s, { tipo: 'jogar', jogador: eu, uid, local }))) setSelecionada(null)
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
            rotulo: `Mover para ${nomeLocal(e, i)}`,
            onClick: () => {
              setDetalhe(null)
              tentar(() => planejar(s, { tipo: 'mover', jogador: eu, uid: koby.uid, local: i }))
            },
          }))
      : undefined

  return (
    <main className="partida">
      <header className="topo">
        <span className="jogador">
          {s.nomes[oponente]}{placa(oponente)} <small>mão {o.mao.length} · deck {o.deck.length} · desc. {o.descarte.length}</small>
        </span>
        <button className="icone" aria-label="Menu" onClick={() => setMenu('aberto')}>☰</button>
      </header>

      <Mesa
        estado={e} lado={eu} versos={s.versos} modo="planejando" validos={validos}
        onLocal={carta ? (i) => !arrastando && selecionada && jogar(selecionada, i) : undefined}
        onFaixa={(i) => setDetalhe({ tipo: 'local', local: i })}
        onCarta={(uid) => setDetalhe({ tipo: 'carta', uid })}
      />

      <div className="info">
        <span className="jogador">{s.nomes[eu]}{placa(eu)}</span>
        <span>Turno {e.turno}/{e.turnoFinal}</span>
        <span className="energia">⚡ {energiaRestante(e, eu)}/{j.energia}</span>
        <small>deck {j.deck.length} · desc. {j.descarte.length}</small>
      </div>

      <Mao
        estado={e} lado={eu} verso={s.versos[eu]} selecionada={selecionada}
        onSelecionar={setSelecionada}
        onDetalhe={(uid) => setDetalhe({ tipo: 'carta', uid })}
        onArrastar={setArrastando}
        onSoltar={(uid, local) => {
          if (local !== null) jogar(uid, local)
        }}
      />

      <div className="barra">
        <button disabled={jogadas.length === 0} onClick={() => tentar(() => planejar(s, { tipo: 'desfazer', jogador: eu }))}>Desfazer</button>
        <button disabled={!selecionada} onClick={() => selecionada && setDetalhe({ tipo: 'carta', uid: selecionada })}>Detalhes</button>
        <button className="primario" onClick={() => tentar(() => confirmar(s))}>Confirmar turno</button>
      </div>

      {aviso && <div className="aviso" role="alert">{aviso}</div>}
      {detalhe && (
        <DetalheCarta estado={e} alvo={detalhe} verso={s.versos[eu]} onFechar={() => setDetalhe(null)} acoes={acoesDetalhe} />
      )}
      {menu === 'aberto' && (
        <div className="modal" onClick={() => setMenu('fechado')}>
          <div className="detalhe" onClick={(ev) => ev.stopPropagation()}>
            <h2>Menu</h2>
            <div className="acoes coluna-acoes">
              <button onClick={() => setMenu('log')}>Log da partida</button>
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
            <p>{s.nomes[eu]} perde a partida.</p>
            <div className="acoes">
              <button className="perigo" onClick={() => { setMenu('fechado'); onSessao(desistir(s, eu)) }}>Desistir</button>
              <button onClick={() => setMenu('fechado')}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
      {menu === 'log' && <Depuracao estado={e} nomes={s.nomes} onFechar={() => setMenu('fechado')} />}
    </main>
  )
}
