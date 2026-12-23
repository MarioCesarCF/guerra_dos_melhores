import { useRef } from 'react'
import { custo, poder, totais } from '../motor'
import { noLocal, nomeLocal, capacidade } from '../motor/nucleo'
import type { CartaInst, Estado, Lado } from '../motor'
import type { Animacao, Saida } from './animacoes'
import { Carta } from './Carta'
import { urlCarta, urlVerso, urlVersoLocal } from './arte'
import type { Verso } from './sessao'
import { useAnimacoes } from './useAnimacoes'

type Props = {
  estado: Estado
  /** quem fica embaixo na tela */
  lado: Lado
  versos: [Verso, Verso]
  /** planejando: mostra as jogadas pendentes e as cartas ocultas do jogador de baixo */
  modo: 'planejando' | 'publico'
  /** locais que aceitam a carta em mãos (destacados) */
  validos?: Set<number>
  destaque?: Set<string>
  /** online: a pontuação de cada um fica do seu lado do local; senão, as duas embaixo dele */
  placarSeparado?: boolean
  /** revelação: o que mudou em relação ao passo anterior */
  anim?: Animacao
  onLocal?: (local: number) => void
  onFaixa?: (local: number) => void
  onCarta?: (uid: string) => void
}

/** Posição da vaga na grade de 2 colunas, para a carta que já saiu dela. */
const naVaga = ({ vaga, linhas }: Saida) => ({
  left: vaga % 2 === 0 ? 0 : 'calc(50% + 1.5px)',
  top: `calc((100% + 3px) * ${Math.floor(vaga / 2) / linhas})`,
})

export function Mesa({ estado, lado, versos, modo, validos, destaque, placarSeparado, anim, onLocal, onFaixa, onCarta }: Props) {
  const raiz = useRef<HTMLDivElement>(null)
  useAnimacoes(raiz, anim)
  const ordem = estado.locais.map((_, i) => i).sort((a, b) => estado.locais[a]!.posicao - estado.locais[b]!.posicao)
  const oponente: Lado = lado === 0 ? 1 : 0

  /** face que a carta tinha antes de virar ou de se transformar */
  const cobertura = (c: CartaInst): string | undefined => {
    const efeito = anim?.cartas[c.uid]
    const era = anim?.antes.cartas[c.uid]
    if (efeito === 'vira') return urlVerso(versos[c.dono])
    return efeito === 'gira' && era ? urlCarta(era.cartaId, era.arte) : undefined
  }

  /** `passado`: desenha um estado que já mudou (cartas saindo, local afundando), sem animar carta a carta */
  const cartaNaMesa = (e: Estado, c: CartaInst, passado = false) => {
    const meuOculta = modo === 'planejando' && c.dono === lado && c.oculta
    const virada = !c.revelada || (c.oculta && !meuOculta)
    return (
      <Carta
        key={c.uid}
        uid={passado ? undefined : c.uid}
        cartaId={c.cartaId}
        arte={c.arte}
        custo={custo(e, c.uid)}
        poder={virada ? 0 : poder(e, c.uid)}
        virada={virada}
        verso={versos[c.dono]}
        destaque={!passado && destaque?.has(c.uid)}
        cobertura={passado ? undefined : cobertura(c)}
        delta={passado ? undefined : anim?.poderes[c.uid]}
        onClick={onCarta && !virada ? () => onCarta(c.uid) : undefined}
      />
    )
  }

  const lado_ = (e: Estado, i: number, quem: Lado, passado: boolean) => {
    const cartas = noLocal(e, i, quem).map((c) => cartaNaMesa(e, c, passado))
    const pendentes =
      modo === 'planejando' && quem === lado
        ? e.jogadores[lado].jogadas
            .filter((j) => j.tipo === 'jogar' && j.local === i)
            .map((j) => {
              const c = e.cartas[j.uid]!
              return <Carta key={j.uid} cartaId={c.cartaId} arte={c.arte} custo={custo(e, j.uid, i)} poder={poder(e, j.uid)} verso={versos[quem]} pendente />
            })
        : []
    const saidas = passado ? [] : (anim?.saidas.filter((s) => s.local === i && s.dono === quem) ?? [])
    return (
      <div className={`lado ${quem === lado ? 'eu' : 'oponente'}`}>
        {cartas}
        {pendentes}
        {Array.from({ length: Math.max(0, capacidade(e, i) - cartas.length - pendentes.length) }, (_, k) => (
          <div key={`v${k}`} className="vaga" />
        ))}
        {saidas.map((s) => (
          <div key={`s${s.uid}`} className="saida" data-saida={s.efeito} style={naVaga(s)} aria-hidden>
            {cartaNaMesa(anim!.antes, anim!.antes.cartas[s.uid]!, true)}
          </div>
        ))}
      </div>
    )
  }

  const conteudo = (e: Estado, i: number, passado = false) => {
    const l = e.locais[i]!
    const placar = totais(e)[i]!
    const [pOp, pEu] = [placar[oponente], placar[lado]]
    return (
      <>
        {lado_(e, i, oponente, passado)}
        <div className="centro">
          {placarSeparado && <div className="placar um"><b className={pOp > pEu ? 'lidera' : ''}>{pOp}</b></div>}
          <div className="faixa" onClick={onFaixa ? (ev) => { ev.stopPropagation(); onFaixa(i) } : undefined}>
            <img src={l.revelado ? urlCarta(l.cartaId) : urlVersoLocal()} alt={l.revelado ? nomeLocal(e, i) : 'Local oculto'} draggable={false} />
            <span className="nome-local">{l.revelado ? nomeLocal(e, i) : '?'}</span>
            {!passado && anim?.locais[i] === 'vira' && <img className="cobertura" src={urlVersoLocal()} alt="" draggable={false} />}
          </div>
          <div className={`placar ${placarSeparado ? 'um' : ''}`}>
            {!placarSeparado && <b className={pOp > pEu ? 'lidera' : ''}>{pOp}</b>}
            <b className={pEu > pOp ? 'lidera' : ''}>{pEu}</b>
          </div>
        </div>
        {lado_(e, i, lado, passado)}
      </>
    )
  }

  return (
    <div className="mesa" ref={raiz}>
      {ordem.map((i) => {
        if (estado.locais[i]!.removido) {
          return (
            <div key={i} className="coluna removida">
              <div className="faixa">Removido</div>
              {anim?.locais[i] === 'afunda' && <div className="coluna afundando" aria-hidden>{conteudo(anim.antes, i, true)}</div>}
            </div>
          )
        }
        return (
          <div
            key={i}
            className={`coluna ${validos?.has(i) ? 'valido' : ''}`}
            data-local={i}
            onClick={onLocal ? () => onLocal(i) : undefined}
          >
            {conteudo(estado, i)}
          </div>
        )
      })}
      {([oponente, lado] as const).map((quem) => {
        const n = anim?.descartes.filter((d) => d === quem).length ?? 0
        if (n === 0) return null
        return (
          <div key={`d${quem}`} className={`descartes ${quem === lado ? 'eu' : 'oponente'}`} aria-hidden>
            {Array.from({ length: n }, (_, k) => <img key={k} className="descartada" src={urlVerso(versos[quem])} alt="" />)}
          </div>
        )
      })}
    </div>
  )
}
