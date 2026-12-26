import { useState } from 'react'
import { Fim } from './Fim'
import { Planejamento } from './Planejamento'
import { Revelacao } from './Revelacao'
import type { Verso } from './sessao'
import { agir, confirmar, depoisDaRevelacao, guia, novoTutorial, proximaFala } from './tutorial-roteiro'

type Props = {
  onSair: () => void
  onOnline: () => void
  onCartas: () => void
}

const NOMES: [string, string] = ['Você', 'Oponente']
const VERSOS: [Verso, Verso] = ['merry', 'caveira']

/** Partida guiada. Não é salva: sair no meio recomeça do zero, e a partida em andamento fica como estava. */
export function Tutorial({ onSair, onOnline, onCartas }: Props) {
  const [t, setT] = useState(novoTutorial)

  if (t.fase === 'revelando' && t.antes) {
    return (
      <Revelacao
        antes={t.antes} quadros={t.quadros} lado={0} nomes={NOMES} versos={VERSOS}
        onFim={() => setT(depoisDaRevelacao(t))}
      />
    )
  }
  if (t.fase === 'fim') {
    return (
      <Fim estado={t.estado} nomes={NOMES} versos={VERSOS} lado={0} placarSeparado>
        <p className="fim-tutorial">Você terminou o tutorial. Vence quem ganhar 2 dos 3 locais; no empate, decide o Poder somado.</p>
        <button className="primario" onClick={onOnline}>Jogar online</button>
        <button onClick={onCartas}>Ver as cartas</button>
        <button onClick={onSair}>Menu</button>
      </Fim>
    )
  }
  const g = guia(t)
  return (
    <Planejamento
      estado={t.estado} eu={0} nomes={NOMES} versos={VERSOS}
      onAcao={(a) => setT(agir(t, a))}
      onConfirmar={() => setT(confirmar(t))}
      onDesistir={onSair}
      guia={{ ...g, onProxima: () => setT(proximaFala(t)) }}
    />
  )
}
