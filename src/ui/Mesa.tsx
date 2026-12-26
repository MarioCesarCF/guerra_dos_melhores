import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { custo, poder, totais } from '../motor'
import { noLocal, nomeLocal, capacidade } from '../motor/nucleo'
import type { CartaInst, Estado, Lado } from '../motor'
import { DESTINO } from './animacoes'
import type { Animacao, NoPalco, Pilha, Saida } from './animacoes'
import { Carta } from './Carta'
import { habilidadeDe, nomeCarta, urlCarta, urlVerso, urlVersoLocal } from './arte'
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
  /** tutorial: local para onde a carta deve ir */
  guiado?: number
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

/** Locais em jogo, da esquerda para a direita. */
const ordemNaMesa = (e: Estado) =>
  e.locais.map((_, i) => i).filter((i) => !e.locais[i]!.removido).sort((a, b) => e.locais[a]!.posicao - e.locais[b]!.posicao)

const NOME_ZONA: Record<Pilha, string> = { mao: 'Mão', deck: 'Deck', descarte: 'Cemitério' }

export function Mesa({ estado, lado, versos, modo, validos, guiado, destaque, placarSeparado, anim, onLocal, onFaixa, onCarta }: Props) {
  const raiz = useRef<HTMLDivElement>(null)
  useAnimacoes(raiz, anim)
  const ordem = ordemNaMesa(estado)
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
    // no meio da revelação (escolha pendente) as jogadas já estão na mesa
    const jogadas = modo === 'planejando' && quem === lado && !e.aguardando ? e.jogadores[lado].jogadas : []
    const saindo = new Set(jogadas.filter((j) => j.tipo === 'mover').map((j) => j.uid))
    const cartas = noLocal(e, i, quem).filter((c) => !saindo.has(c.uid)).map((c) => cartaNaMesa(e, c, passado))
    const pendentes = jogadas
      .filter((j) => j.local === i)
      .map((j) => {
        const c = e.cartas[j.uid]!
        const custoAqui = custo(e, j.uid, j.tipo === 'jogar' ? i : undefined)
        return <Carta key={j.uid} cartaId={c.cartaId} arte={c.arte} custo={custoAqui} poder={poder(e, j.uid)} verso={versos[quem]} pendente />
      })
    const saidas = passado ? [] : (anim?.saidas.filter((s) => s.local === i && s.dono === quem) ?? [])
    return (
      <div className={`lado ${quem === lado ? 'eu' : 'oponente'}`}>
        {cartas}
        {pendentes}
        {Array.from({ length: Math.max(0, capacidade(e, i) - cartas.length - pendentes.length) }, (_, k) => (
          <div key={`v${k}`} className="vaga" />
        ))}
        {saidas.map((s) => (
          <div key={`s${s.uid}`} className="saida" data-saida style={naVaga(s)} aria-hidden>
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
            {!passado && anim?.locais[i] === 'muda' && <img className="cobertura" src={urlCarta(anim.antes.locais[i]!.cartaId)} alt="" draggable={false} />}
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

  /** a carta grande no centro, como estava antes de sair ou como entra */
  const noPalco = (p: NoPalco) => {
    const e = p.efeito === 'invoca' || !anim!.antes.cartas[p.uid] ? estado : anim!.antes
    const c = e.cartas[p.uid]!
    const [era, ficou] = [custo(e, p.uid), custo(estado, p.uid)]
    return (
      <div key={p.uid} className="palco-carta" data-palco={p.uid}>
        <div className="palco-corpo">
          <Carta cartaId={c.cartaId} arte={c.arte} custo={era} poder={p.virada ? 0 : poder(e, p.uid)} virada={p.virada} verso={versos[p.dono]} />
          {p.efeito === 'destroi' && <i className="rachadura" />}
          {p.efeito === 'volta' && ficou !== era && (
            <>
              <b className="custo-novo">{ficou}</b>
              <b className="custo-delta">{ficou > era ? '+' : ''}{ficou - era}</b>
            </>
          )}
        </div>
      </div>
    )
  }
  const palco = anim?.palco ?? []
  const pilhas = new Set(palco.flatMap((p) => [p.de, DESTINO[p.efeito]].filter((z) => z && z in NOME_ZONA).map((z) => `${p.dono}-${z}`)))
  const antes = anim && ordemNaMesa(anim.antes)

  return (
    <div className="mesa" ref={raiz}>
      {ordem.map((i) => {
        return (
          <div
            key={i}
            className={`coluna ${validos?.has(i) ? 'valido' : ''} ${guiado === i ? 'guiado' : ''}`}
            data-local={i}
            data-carta-local={estado.locais[i]!.cartaId}
            onClick={onLocal ? () => onLocal(i) : undefined}
          >
            {conteudo(estado, i)}
          </div>
        )
      })}
      {ordem.filter((i) => anim?.locais[i] === 'vira').map((i) => {
        const { cartaId } = estado.locais[i]!
        return (
          <div key={`cena${i}`} className="cena" data-cena={i} aria-hidden>
            <div className="cena-fundo" />
            <div className="cena-carta">
              <div className="cena-giro">
                <img src={urlCarta(cartaId)} alt="" />
                <span className="nome-local">{nomeCarta(cartaId)}</span>
                <img className="cobertura" src={urlVersoLocal()} alt="" />
              </div>
            </div>
            <p className="cena-texto">{habilidadeDe(cartaId)}</p>
          </div>
        )
      })}
      {antes?.filter((i) => anim!.locais[i] === 'afunda').map((i) => (
        <div
          key={`f${i}`} className="coluna afundando" aria-hidden
          style={{ '--coluna': antes.indexOf(i) + (3 - antes.length) / 2 } as CSSProperties}
        >
          {conteudo(anim!.antes, i, true)}
        </div>
      ))}
      {palco.length > 0 && (
        <div className="palco" aria-hidden style={{ '--largura': palco.length === 1 ? '54%' : palco.length === 2 ? '40%' : '23%' } as CSSProperties}>
          <div className="palco-fundo" />
          {[...pilhas].map((chave) => {
            const [dono, zona] = chave.split('-') as [string, Pilha]
            return <span key={chave} className={`pilha na-${zona} ${Number(dono) === lado ? 'eu' : 'oponente'}`} data-pilha={chave}>{NOME_ZONA[zona]}</span>
          })}
          {palco.map(noPalco)}
        </div>
      )}
    </div>
  )
}
