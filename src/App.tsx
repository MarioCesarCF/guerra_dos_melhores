import { lazy, Suspense, useEffect, useState } from 'react'
import { lerSalaSalva } from './online/armazenamento'
import { codigoDoLink } from './online/codigo'
import { Menu } from './ui/Menu'
import { Partida } from './ui/Partida'
import { apagar, ler, salvar } from './ui/persistencia'
import { novaSessao } from './ui/sessao'
import { aoMudarVisibilidade, liberar } from './ui/som'
import type { Configuracao, Sessao } from './ui/sessao'
import { sortearDeck } from './dados/decks'

const Online = lazy(() =>
  import('./ui/online/Online').catch(() => ({
    default: ({ onInicio }: { onInicio: () => void }) => (
      <main className="privacidade">
        <h1>Não foi possível abrir</h1>
        <p>Confira a internet, feche o app e abra de novo.</p>
        <button onClick={onInicio}>Voltar</button>
      </main>
    ),
  })),
)

/** Código do link de convite. Some do endereço para não valer de novo ao recarregar. */
function lerConvite(): string | null {
  const codigo = codigoDoLink(location.href)
  if (location.search) history.replaceState(null, '', location.pathname)
  return codigo
}
const CONVITE = lerConvite()

export function App() {
  const [convite, setConvite] = useState(CONVITE)
  const [online, setOnline] = useState(!!CONVITE)
  const [salva, setSalva] = useState<Sessao | null>(() => ler())
  const [sessao, setSessao] = useState<Sessao | null>(null)
  const [ultima, setUltima] = useState<Configuracao | null>(null)

  useEffect(() => {
    window.addEventListener('pointerup', liberar)
    window.addEventListener('keydown', liberar)
    document.addEventListener('visibilitychange', aoMudarVisibilidade)
    return () => {
      window.removeEventListener('pointerup', liberar)
      window.removeEventListener('keydown', liberar)
      document.removeEventListener('visibilitychange', aoMudarVisibilidade)
    }
  }, [])

  const mudar = (s: Sessao) => {
    setSessao(s)
    salvar(s)
    if (s.fase === 'fim') setSalva(null)
  }

  const iniciar = (c: Configuracao) => {
    setUltima(c)
    mudar(novaSessao(c))
  }

  const sair = () => {
    setSessao(null)
    setSalva(ler())
  }

  if (online) {
    return (
      <Suspense fallback={<main className="privacidade"><h1>Abrindo…</h1></main>}>
        <Online
          convite={convite}
          onInicio={() => {
            setConvite(null)
            setOnline(false)
          }}
        />
      </Suspense>
    )
  }
  if (sessao) {
    return (
      <Partida
        sessao={sessao}
        onSessao={mudar}
        onMenu={sair}
        onRevanche={() => {
          const seed = (Math.random() * 2 ** 31) | 0
          const base = ultima ?? { seed, decks: [sortearDeck(seed), sortearDeck(seed + 1)], nomes: sessao.nomes, versos: sessao.versos }
          iniciar({ ...base, seed, decks: [sortearDeck(seed), sortearDeck(seed + 1)], nomes: sessao.nomes, versos: sessao.versos })
        }}
      />
    )
  }
  return (
    <Menu
      sala={lerSalaSalva()?.codigo ?? null}
      onOnline={() => setOnline(true)}
      podeContinuar={!!salva}
      onContinuar={() => salva && setSessao(salva)}
      onIniciar={(c) => {
        apagar()
        iniciar(c)
      }}
    />
  )
}
