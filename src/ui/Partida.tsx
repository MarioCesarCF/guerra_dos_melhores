import { Escolha } from './Escolha'
import { Fim } from './Fim'
import { Planejamento } from './Planejamento'
import { Privacidade } from './Privacidade'
import { Revelacao } from './Revelacao'
import { confirmar, continuar, depoisDaRevelacao, desistir, escolher, planejar, podeReabrir, reabrir } from './sessao'
import type { Sessao } from './sessao'

type Props = {
  sessao: Sessao
  onSessao: (s: Sessao) => void
  onRevanche: () => void
  onMenu: () => void
}

/** Partida no mesmo celular: costura as telas conforme a fase da sessão. */
export function Partida({ sessao: s, onSessao, onRevanche, onMenu }: Props) {
  const e = s.estado
  if (s.fase === 'privacidade') {
    return (
      <Privacidade
        nome={s.nomes[s.lado]} depois={s.depois} onContinuar={() => onSessao(continuar(s))}
        desfazer={podeReabrir(s) ? { nome: s.nomes[s.lado === 0 ? 1 : 0], onClick: () => onSessao(reabrir(s)) } : undefined}
      />
    )
  }
  if (s.fase === 'fim') {
    return (
      <Fim estado={e} nomes={s.nomes} versos={s.versos} lado={0}>
        <button className="primario" onClick={onRevanche}>Revanche</button>
        <button onClick={onMenu}>Menu</button>
      </Fim>
    )
  }
  if (s.fase === 'revelando' && s.antes) {
    return (
      <Revelacao
        antes={s.antes} quadros={s.quadros} lado={s.lado} nomes={s.nomes} versos={s.versos}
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
  return (
    <Planejamento
      estado={e} eu={s.lado} nomes={s.nomes} versos={s.versos}
      onAcao={(a) => onSessao(planejar(s, a))}
      onConfirmar={() => onSessao(confirmar(s))}
      onDesistir={() => onSessao(desistir(s, s.lado))}
    />
  )
}
