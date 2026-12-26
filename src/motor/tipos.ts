// Tipos do motor. Tudo é JSON puro (sem Map/Set/classe) para poder ir ao Firebase.

export type Lado = 0 | 1

export type Zona = 'deck' | 'mao' | 'campo' | 'descarte' | 'removida'

/** Modificador permanente de Poder. `define` substitui o valor acumulado até ali. */
export type Modificador = { tipo: 'soma' | 'define'; valor: number; origem: string }

export type CartaInst = {
  uid: string
  cartaId: string
  dono: Lado
  zona: Zona
  /** índice em `Estado.locais` quando está no campo */
  local: number | null
  /** ordem global de chegada ao local, jogada ou movida (posição nele e quem age primeiro) */
  ordem: number
  revelada: boolean
  /** cartas do Smoker: no campo, viradas, até o fim da partida */
  oculta: boolean
  /** efeitos (Ao Revelar e Constante) anulados, ex.: Amazon Lily */
  anulada: boolean
  mods: Modificador[]
  /** soma ao custo impresso (Aokiji, Nami, Ace) */
  custoMod: number
  /** custo trocado pelo Fujitora */
  custoFixo: number | null
  /** por que foi para o descarte */
  saida: 'descartada' | 'destruida' | null
  /** turno em que entrou no campo vinda da mão */
  turnoJogada: number | null
  /** índice da arte (Gigante sorteia) */
  arte: number
}

export type LocalInst = {
  cartaId: string
  /** posição na mesa, 0 = esquerda. Zou troca posições. */
  posicao: number
  revelado: boolean
  removido: boolean
  /** a Big Mom está destruindo este local: as cartas ainda estão nele, mas nada mais entra */
  caindo?: boolean
}

export type Jogada =
  | { tipo: 'jogar'; uid: string; local: number }
  | { tipo: 'mover'; uid: string; local: number }

export type Jogador = {
  deck: string[]
  mao: string[]
  descarte: string[]
  energia: number
  confirmou: boolean
  jogadas: Jogada[]
}

export type EfeitoPendente =
  | { tipo: 'energia'; jogador: Lado; turno: number; valor: number }
  | { tipo: 'bloqueio'; jogador: Lado; local: number; turno: number }
  | { tipo: 'hina'; jogador: Lado; local: number }
  | { tipo: 'thriller'; jogador: Lado }

export type Escolha = {
  jogador: Lado
  tipo: 'alvos' | 'descartar'
  opcoes: string[]
  min: number
  max: number
  /** id da carta que pede a escolha, para a interface explicar */
  origem: string
}

export type Passo =
  | { tipo: 'inicioDoTurno' }
  | { tipo: 'revelarFila' }
  | { tipo: 'posicionarJogadas' }
  | { tipo: 'executarJogada'; jogador: Lado; jogada: Jogada }
  | { tipo: 'fimDoTurno' }
  | { tipo: 'fimDaPartida' }

export type Evento =
  | { t: 'turno'; turno: number }
  | { t: 'localRevelado'; local: number }
  | { t: 'revelou'; uid: string }
  | { t: 'ocultou'; uid: string }
  | { t: 'moveu'; uid: string; de: number; para: number }
  | { t: 'destruiu'; uid: string }
  | { t: 'descartou'; uid: string }
  | { t: 'criou'; uid: string }
  | { t: 'poder'; uid: string; valor: number }
  | { t: 'transformou'; uid: string; em: string }
  | { t: 'comprou'; jogador: Lado; uid: string }
  | { t: 'localRemovido'; local: number }
  | { t: 'trocouLocais'; a: number; b: number }
  /** a carta `de` (que era `carta` na hora) mirou estas cartas da mesa; vem antes do que acontece com elas */
  | { t: 'mirou'; de: string; carta: string; alvos: string[] }
  | { t: 'fim'; vencedor: Lado | null; motivo: Motivo }

export type Motivo = 'normal' | 'desistencia'

export type Resultado = { vencedor: Lado | null; motivo: Motivo; totais: [number, number][] }

export type Estado = {
  /** como cada deck começou (a carta pode ter se transformado ou mudado de dono depois) */
  deckInicial: [{ uid: string; cartaId: string }[], { uid: string; cartaId: string }[]]
  seed: number
  rng: number
  turno: number
  turnoFinal: number
  prioridade: Lado
  proximoUid: number
  proximaOrdem: number
  jogadores: [Jogador, Jogador]
  cartas: Record<string, CartaInst>
  locais: LocalInst[]
  efeitos: EfeitoPendente[]
  fila: Passo[]
  aguardando: Escolha | null
  respostas: string[][]
  resultado: Resultado | null
  log: Evento[]
}

export type Acao =
  | { tipo: 'jogar'; jogador: Lado; uid: string; local: number }
  | { tipo: 'mover'; jogador: Lado; uid: string; local: number }
  | { tipo: 'desfazer'; jogador: Lado }
  | { tipo: 'confirmar'; jogador: Lado }
  /** volta atrás na confirmação, enquanto o outro não confirmou; as jogadas ficam */
  | { tipo: 'reabrir'; jogador: Lado }
  | { tipo: 'escolher'; jogador: Lado; uids: string[] }
  | { tipo: 'desistir'; jogador: Lado }
