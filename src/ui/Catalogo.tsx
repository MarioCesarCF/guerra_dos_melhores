import { useMemo, useState } from 'react'
import type { Categoria, TipoCarta } from '../dados/tipos'
import { carta } from '../motor/dados'
import { Carta } from './Carta'
import { CartasCriadas, TextoCarta } from './TextoCarta'
import { nomeCarta, urlCarta } from './arte'
import { agrupar, CATEGORIAS, CUSTOS, filtrar, NOME_CATEGORIA, NOME_TIPO, SEM_FILTRO, TIPOS } from './filtroCartas'
import type { Filtro } from './filtroCartas'
import { criadasPor } from './criadas'

type Props = {
  /** "Voltar" no menu, "Voltar à partida" durante o jogo */
  rotuloVoltar: string
  onVoltar: () => void
}

/** Todas as cartas e locais do jogo, com busca, filtros e detalhe. */
export function Catalogo({ rotuloVoltar, onVoltar }: Props) {
  const [filtro, setFiltro] = useState<Filtro>(SEM_FILTRO)
  const [aberta, setAberta] = useState<string | null>(null)
  const grupos = useMemo(() => agrupar(filtrar(filtro)), [filtro])
  const mudar = (f: Partial<Filtro>) => setFiltro({ ...filtro, ...f })
  // local não tem categoria nem custo: os filtros que não valem saem junto
  const mudarTipo = (tipo: TipoCarta | null) => mudar(tipo === 'local' ? { tipo, categoria: null, custo: null } : { tipo })

  return (
    <div className="catalogo" role="region" aria-label="Cartas do jogo">
      <header className="catalogo-topo">
        <div className="catalogo-titulo">
          <h1>Cartas</h1>
          <button onClick={onVoltar}>{rotuloVoltar}</button>
        </div>
        <input
          type="search" aria-label="Buscar pelo nome" placeholder="Buscar pelo nome" value={filtro.texto}
          onChange={(ev) => mudar({ texto: ev.target.value })}
        />
        <div className="catalogo-filtros">
          <select aria-label="Tipo" value={filtro.tipo ?? ''} onChange={(ev) => mudarTipo((ev.target.value || null) as TipoCarta | null)}>
            <option value="">Tipo</option>
            {TIPOS.map((t) => <option key={t} value={t}>{NOME_TIPO[t]}</option>)}
          </select>
          <select
            aria-label="Habilidade" value={filtro.categoria ?? ''} disabled={filtro.tipo === 'local'}
            onChange={(ev) => mudar({ categoria: (ev.target.value || null) as Categoria | null })}
          >
            <option value="">Habilidade</option>
            {CATEGORIAS.map((c) => <option key={c} value={c}>{NOME_CATEGORIA[c]}</option>)}
          </select>
          <select
            aria-label="Custo" value={filtro.custo ?? ''} disabled={filtro.tipo === 'local'}
            onChange={(ev) => mudar({ custo: ev.target.value === '' ? null : Number(ev.target.value) })}
          >
            <option value="">Custo</option>
            {CUSTOS.map((c) => <option key={c} value={c}>Custo {c}</option>)}
          </select>
        </div>
      </header>

      {grupos.map((g) => (
        <section key={g.tipo}>
          <h2>{NOME_TIPO[g.tipo]} <small>{g.cartas.length}</small></h2>
          <div className={`grade ${g.tipo === 'local' ? 'de-locais' : ''}`}>
            {g.cartas.map((c) => (
              <button key={c.id} aria-label={c.nome} onClick={() => setAberta(c.id)}>
                {c.tipo === 'local'
                  ? <><img src={urlCarta(c.id)} alt="" loading="lazy" /><span>{c.nome}</span></>
                  : <Carta cartaId={c.id} custo={c.custo} poder={c.poder} verso="merry" />}
              </button>
            ))}
          </div>
        </section>
      ))}
      {grupos.length === 0 && (
        <div className="catalogo-vazio" role="status">
          <p>Nenhuma carta com esse nome e esses filtros.</p>
          <button onClick={() => setFiltro(SEM_FILTRO)}>Limpar busca e filtros</button>
        </div>
      )}

      {aberta && <DetalheCatalogo key={aberta} principal={aberta} onFechar={() => setAberta(null)} />}
    </div>
  )
}

/** Carta com os valores impressos, as outras artes, o texto e as cartas que ela cria. */
function DetalheCatalogo({ principal, onFechar }: { principal: string; onFechar: () => void }) {
  const [frente, setFrente] = useState(principal)
  const [arte, setArte] = useState(0)
  const c = carta(frente)
  const trazer = (id: string) => {
    setFrente(id)
    setArte(0)
  }
  return (
    <div className="modal" onClick={onFechar}>
      <div className="detalhe" role="dialog" aria-label={c.nome} onClick={(ev) => ev.stopPropagation()}>
        {c.tipo === 'local'
          ? <img className="detalhe-local" src={urlCarta(c.id)} alt={c.nome} />
          : <Carta cartaId={c.id} arte={arte} custo={c.custo} poder={c.poder} verso="merry" grande />}
        {c.imagens.length > 1 && (
          <div className="artes" role="group" aria-label="Artes desta carta">
            {c.imagens.map((img, i) => (
              <button key={img} aria-label={`Arte ${i + 1}`} aria-pressed={i === arte} onClick={() => setArte(i)}>
                <img src={urlCarta(c.id, i)} alt="" />
              </button>
            ))}
          </div>
        )}
        <h2>{nomeCarta(c.id)}</h2>
        {c.tipo !== 'local' && <p className="numeros">Custo {c.custo} · Poder {c.poder}</p>}
        <TextoCarta cartaId={c.id} aberto />
        <CartasCriadas ids={[principal, ...criadasPor(principal)].filter((id) => id !== frente)} principal={principal} onTrazer={trazer} />
        <button className="fechar" onClick={onFechar}>Fechar</button>
      </div>
    </div>
  )
}
