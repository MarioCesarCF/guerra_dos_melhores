// Tutorial: partida guiada com as telas de verdade. Lógica pura, sem React. As regras vêm do motor; aqui só
// ficam o roteiro, as falas (tiradas do docs/regras.md) e o que a pessoa pode fazer em cada turno guiado.
import { aplicar, aplicarComQuadros, criarPartida, motivoInvalido } from '../motor'
import type { Acao, Estado, Lado } from '../motor'
import { antesDaAbertura } from './animacoes'
import { nomeCarta } from './arte'

const EU: Lado = 0
const OPONENTE: Lado = 1

/** Com esta seed o oponente revela primeiro no turno 1, e a Boa Hancock encontra a Alvida. */
const SEED = 1
const LOCAIS = ['baratie', 'loguetown', 'skypiea']
const DECKS: [string[], string[]] = [
  ['boa-hancock', 'luffy', 'sanji', 'zoro', 'katakuri', 'mihawk', 'jaguar-d-saul', 'oars', 'crocus', 'rayleigh', 'jinbe', 'jozu'],
  ['alvida', 'koby', 'shu', 'garp', 'blueno', 'yamato', 'cracker', 'sentomaru', 'newgate', 'shiryu', 'ivankov', 'arlong'],
]

type Jogada = { carta: string; local: number }
type Turno = {
  oponente: Jogada[]
  /** falas lidas com "Próximo"; a última fica até a pessoa jogar */
  falas: string[]
  /** turno guiado: a única jogada aceita, e a fala de depois dela */
  guiada?: Jogada & { depois: string }
}

const ROTEIRO: Turno[] = [
  {
    oponente: [{ carta: 'alvida', local: 0 }, { carta: 'koby', local: 1 }],
    falas: [
      'Bem-vindo! São 3 locais e 6 turnos. Vence a partida quem ganhar em pelo menos 2 locais.',
      'Em cada carta, o círculo azul é o custo em energia e o vermelho é o Poder. Ganha o local quem tiver mais Poder nele.',
      'A energia é igual ao número do turno. Agora você tem 1, o custo da Boa Hancock.',
      'Arraste a Boa Hancock para o Baratie. Ou toque nela e depois no local.',
    ],
    guiada: { carta: 'boa-hancock', local: 0, depois: 'Agora toque em Confirmar turno. Só então você vê o que o oponente jogou.' },
  },
  {
    oponente: [{ carta: 'shu', local: 2 }],
    falas: [
      'Ao Revelar é o efeito que acontece quando a carta vira. O da Boa Hancock destruiu a Alvida.',
      'Cada local também tem um efeito. O Baratie dá +1 de Poder: por isso a Boa Hancock está com 4.',
      'Neste turno você tem 2 de energia. A que sobra não acumula para o próximo.',
      'O Koby do oponente tem 4 de Poder no Loguetown. Jogue o Luffy lá.',
    ],
    guiada: { carta: 'luffy', local: 1, depois: 'Mudou de ideia? Desfazer devolve a carta para a mão. Se está tudo certo, toque em Confirmar turno.' },
  },
  {
    oponente: [{ carta: 'blueno', local: 0 }],
    falas: [
      'Constante é o efeito que vale enquanto a carta está na mesa. O Luffy ganhou +5 porque o oponente tem uma carta com 4 ou mais ali.',
      'A ★ mostra quem está vencendo a partida. Quem está vencendo revela as cartas primeiro.',
      'No Skypiea as cartas custam 1 a menos. O Mihawk custa 4, mas lá sai por 3.',
      'Jogue o Mihawk no Skypiea. Para ler uma carta antes de jogar, segure o dedo nela.',
    ],
    guiada: { carta: 'mihawk', local: 2, depois: 'Sozinho no local, o Mihawk ganha +4 de Poder. Toque em Confirmar turno.' },
  },
  {
    oponente: [{ carta: 'yamato', local: 1 }],
    falas: ['Agora é com você! Jogue quantas cartas a energia deixar. Cada local aceita até 4 cartas de cada jogador.'],
  },
  {
    oponente: [{ carta: 'sentomaru', local: 0 }],
    falas: ['Toque nos locais e nas cartas da mesa para ler o que fazem. No ☰ estão todas as cartas do jogo.'],
  },
  {
    oponente: [{ carta: 'newgate', local: 2 }],
    falas: ['Último turno! Se cada um vencer 1 local e o outro empatar, ganha quem tiver mais Poder somando os 3 locais.'],
  },
]

export type Tutorial = {
  estado: Estado
  fase: 'revelando' | 'planejando' | 'fim'
  /** fala atual do turno */
  fala: number
  antes: Estado | null
  quadros: Estado[]
}

export type Guia = {
  texto: string
  /** há outra fala depois desta */
  temProxima: boolean
  /** carta da mão e local em destaque */
  uid?: string
  local?: number
  /** o que falta é confirmar o turno */
  confirmar: boolean
}

const turnoDe = (e: Estado): Turno => ROTEIRO[e.turno - 1]!
const naMao = (e: Estado, lado: Lado, cartaId: string) => e.jogadores[lado].mao.find((u) => e.cartas[u]!.cartaId === cartaId)

export function novoTutorial(): Tutorial {
  const estado = criarPartida({ seed: SEED, decks: DECKS, locais: LOCAIS, semEmbaralhar: true })
  return { estado, fase: 'revelando', fala: 0, antes: antesDaAbertura(estado), quadros: [estado] }
}

/** O que o balão diz e o que fica em destaque na mesa. */
export function guia(t: Tutorial): Guia {
  const { falas, guiada } = turnoDe(t.estado)
  if (guiada && t.estado.jogadores[EU].jogadas.length > 0) return { texto: guiada.depois, temProxima: false, confirmar: true }
  const temProxima = t.fala < falas.length - 1
  const texto = falas[t.fala]!
  if (temProxima || !guiada) return { texto, temProxima, confirmar: false }
  return { texto, temProxima, uid: naMao(t.estado, EU, guiada.carta), local: guiada.local, confirmar: false }
}

export function proximaFala(t: Tutorial): Tutorial {
  return guia(t).temProxima ? { ...t, fala: t.fala + 1 } : t
}

/** Jogar ou desfazer. Num turno guiado, só vale a jogada do roteiro; as outras lançam Error com a dica. */
export function agir(t: Tutorial, a: Acao): Tutorial {
  if (t.fase !== 'planejando') throw new Error('não é hora de jogar')
  const { guiada } = turnoDe(t.estado)
  if (guiada && a.tipo === 'jogar' && (t.estado.cartas[a.uid]?.cartaId !== guiada.carta || a.local !== guiada.local)) {
    throw new Error(dica(guiada))
  }
  return { ...t, estado: aplicar(t.estado, a) }
}

const dica = (j: Jogada) => `neste turno, jogue ${nomeCarta(j.carta)} em ${nomeCarta(LOCAIS[j.local]!)}`

/** As jogadas do oponente só entram aqui: antes disso a pessoa ainda pode desfazer, e nada vaza na tela. */
export function confirmar(t: Tutorial): Tutorial {
  if (t.fase !== 'planejando') throw new Error('não é hora de confirmar')
  const { guiada, oponente } = turnoDe(t.estado)
  if (guiada && !t.estado.jogadores[EU].jogadas.length) throw new Error(dica(guiada))
  let e = t.estado
  for (const j of oponente) {
    const uid = naMao(e, OPONENTE, j.carta)
    if (!uid) continue
    // com o local cheio, usa o próximo que aceitar
    const acao = [0, 1, 2]
      .map((k): Acao => ({ tipo: 'jogar', jogador: OPONENTE, uid, local: (j.local + k) % 3 }))
      .find((a) => !motivoInvalido(e, a))
    if (acao) e = aplicar(e, acao)
  }
  e = aplicar(e, { tipo: 'confirmar', jogador: OPONENTE })
  const { estado, quadros } = aplicarComQuadros(e, { tipo: 'confirmar', jogador: EU })
  return { estado, fase: 'revelando', fala: 0, antes: e, quadros }
}

export function depoisDaRevelacao(t: Tutorial): Tutorial {
  return { ...t, fase: t.estado.resultado ? 'fim' : 'planejando', antes: null, quadros: [] }
}

// ---------- convite da primeira vez ----------

const CHAVE = 'gdm.tutorial'

export function jaConvidou(armazem: Pick<Storage, 'getItem'> = localStorage): boolean {
  try {
    return armazem.getItem(CHAVE) !== null
  } catch {
    return true // sem armazenamento, melhor não perguntar a cada abertura
  }
}

export function marcarConvite(armazem: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    armazem.setItem(CHAVE, 'visto')
  } catch {
    /* sem espaço ou modo privado: segue sem salvar */
  }
}
