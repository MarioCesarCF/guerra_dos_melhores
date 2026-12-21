import { useState } from 'react'
import { Menu } from './ui/Menu'
import { Partida } from './ui/Partida'
import { apagar, ler, salvar } from './ui/persistencia'
import { novaSessao } from './ui/sessao'
import type { Configuracao, Sessao } from './ui/sessao'
import { sortearDeck } from './dados/decks'

export function App() {
  const [salva, setSalva] = useState<Sessao | null>(() => ler())
  const [sessao, setSessao] = useState<Sessao | null>(null)
  const [ultima, setUltima] = useState<Configuracao | null>(null)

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
      podeContinuar={!!salva}
      onContinuar={() => salva && setSessao(salva)}
      onIniciar={(c) => {
        apagar()
        iniciar(c)
      }}
    />
  )
}
