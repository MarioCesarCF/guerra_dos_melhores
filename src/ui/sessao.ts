// Lógica pura da partida no mesmo celular: quem está com o aparelho, quando aparece a tela de
// privacidade e o que vem depois da revelação. Sem React. As regras vêm todas do motor.
import { aplicar, aplicarComQuadros, criarPartida } from '../motor'
import type { Acao, Estado, Lado } from '../motor'
import { antesDaAbertura } from './animacoes'

export type Verso = 'princesas' | 'merry' | 'caveira'
export const VERSOS: Verso[] = ['princesas', 'merry', 'caveira']

/**
 * - privacidade: tela "passe o celular para `lado`"; `depois` diz o que abre ao continuar
 * - planejando: `lado` monta as jogadas do turno
 * - revelando: animação dos `quadros`
 * - escolhendo: `lado` responde a `estado.aguardando`
 * - fim: partida acabou
 */
export type Fase = 'privacidade' | 'planejando' | 'revelando' | 'escolhendo' | 'fim'

export type Sessao = {
  nomes: [string, string]
  versos: [Verso, Verso]
  estado: Estado
  fase: Fase
  lado: Lado
  depois: 'planejando' | 'escolhendo'
  /** estado de antes da ação que gerou os `quadros` (a revelação compara os dois) */
  antes: Estado | null
  quadros: Estado[]
}

export type Configuracao = {
  seed: number
  decks: [string[], string[]]
  nomes: [string, string]
  versos: [Verso, Verso]
}

export function nomePadrao(nome: string, lado: Lado): string {
  return nome.trim() || `Jogador ${lado + 1}`
}

/** Começa mostrando o 1º local virar; depois vem a tela de privacidade do jogador 1. */
export function novaSessao(c: Configuracao): Sessao {
  const estado = criarPartida({ seed: c.seed, decks: c.decks })
  return {
    nomes: [nomePadrao(c.nomes[0], 0), nomePadrao(c.nomes[1], 1)],
    versos: c.versos,
    estado,
    fase: 'revelando',
    lado: 0,
    depois: 'planejando',
    antes: antesDaAbertura(estado),
    quadros: [estado],
  }
}

const privacidade = (s: Sessao, lado: Lado, depois: Sessao['depois']): Sessao => ({
  ...s, fase: 'privacidade', lado, depois, antes: null, quadros: [],
})

/** O jogador tocou em "continuar" na tela de privacidade. */
export function continuar(s: Sessao): Sessao {
  if (s.fase !== 'privacidade') return s
  return { ...s, fase: s.depois }
}

/** Jogar, mover ou desfazer do jogador da vez. Lança Error com o motivo se for inválido. */
export function planejar(s: Sessao, a: Acao): Sessao {
  if (s.fase !== 'planejando') throw new Error('não é hora de planejar')
  if (a.jogador !== s.lado) throw new Error('não é a vez desse jogador')
  return { ...s, estado: aplicar(s.estado, a) }
}

/** Depois que a animação termina (ou é pulada): fim, escolha pendente ou próximo turno. */
export function depoisDaRevelacao(s: Sessao): Sessao {
  const e = s.estado
  if (e.resultado) return { ...s, fase: 'fim', antes: null, quadros: [] }
  if (e.aguardando) return privacidade(s, e.aguardando.jogador, 'escolhendo')
  return privacidade(s, 0, 'planejando')
}

function comQuadros(s: Sessao, a: Acao): Sessao {
  const { estado, quadros } = aplicarComQuadros(s.estado, a)
  return { ...s, estado, antes: s.estado, quadros, fase: 'revelando' }
}

/** O jogador da vez confirma o turno. O 1º passa o celular; o 2º dispara a revelação. */
export function confirmar(s: Sessao): Sessao {
  if (s.fase !== 'planejando') throw new Error('não é hora de confirmar')
  const lado = s.lado
  if (!s.estado.jogadores[lado === 0 ? 1 : 0].confirmou) {
    const estado = aplicar(s.estado, { tipo: 'confirmar', jogador: lado })
    return privacidade({ ...s, estado }, lado === 0 ? 1 : 0, 'planejando')
  }
  return comQuadros(s, { tipo: 'confirmar', jogador: lado })
}

/** Quem acabou de confirmar ainda pode voltar atrás: o outro não pegou o celular. */
export function podeReabrir(s: Sessao): boolean {
  return s.fase === 'privacidade' && s.depois === 'planejando' && s.estado.jogadores[s.lado === 0 ? 1 : 0].confirmou
}

/** Desfaz a confirmação de quem passou o celular e volta às jogadas dele. */
export function reabrir(s: Sessao): Sessao {
  if (!podeReabrir(s)) throw new Error('não dá mais para voltar atrás')
  const lado: Lado = s.lado === 0 ? 1 : 0
  return { ...s, estado: aplicar(s.estado, { tipo: 'reabrir', jogador: lado }), fase: 'planejando', lado }
}

/** Resposta à escolha pendente (Sabo, Vegapunk). */
export function escolher(s: Sessao, uids: string[]): Sessao {
  const esc = s.estado.aguardando
  if (s.fase !== 'escolhendo' || !esc) throw new Error('não há escolha pendente')
  return comQuadros(s, { tipo: 'escolher', jogador: esc.jogador, uids })
}

export function desistir(s: Sessao, lado: Lado): Sessao {
  const estado = aplicar(s.estado, { tipo: 'desistir', jogador: lado })
  return { ...s, estado, fase: 'fim', antes: null, quadros: [] }
}

/**
 * Como a sessão volta depois de recarregada: a animação não é retomada e, como não se sabe quem
 * está com o celular, quem estava jogando ou escolhendo passa de novo pela tela de privacidade.
 */
export function retomar(s: Sessao): Sessao {
  if (s.fase === 'revelando') return depoisDaRevelacao(s)
  if (s.fase === 'planejando' || s.fase === 'escolhendo') return privacidade(s, s.lado, s.fase)
  return { ...s, antes: null, quadros: [] }
}
