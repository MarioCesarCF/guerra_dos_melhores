// Onde está cada carta do jogador. A ordem é alfabética para não entregar a ordem do deck.
import type { Estado, Lado } from '../motor'
import { nomeCarta } from './arte'

export type Onde = 'mao' | 'campo' | 'deck' | 'cemiterio' | 'fora'

/** Nomes na tela. Trocar aqui muda em todo lugar da lista. */
export const NOME_ONDE: Record<Onde, string> = {
  deck: 'Porão', mao: 'Tripulação', campo: 'Convés', cemiterio: 'Fundo do Mar', fora: 'Fora da partida',
}

export type ItemDeck = { uid: string; cartaId: string; nome: string; onde: Onde; nota: string | null }

function item(e: Estado, lado: Lado, uid: string, cartaId: string): ItemDeck {
  const c = e.cartas[uid]!
  const jogada = e.jogadores[lado].jogadas.some((j) => j.uid === uid)
  // carta que o oponente tomou e jogou virada: não entrega que é ela na mesa
  const secreta = c.dono !== lado && c.zona === 'campo' && (!c.revelada || c.oculta)
  const onde: Onde = secreta ? 'mao' :
    c.zona === 'campo' || jogada ? 'campo' : c.zona === 'descarte' ? 'cemiterio' : c.zona === 'removida' ? 'fora' : c.zona
  const notas = [
    !secreta && c.cartaId !== cartaId && `virou ${nomeCarta(c.cartaId)}`,
    c.dono !== lado && 'com o oponente',
    onde === 'cemiterio' && c.saida,
  ].filter((n): n is string => !!n)
  return { uid, cartaId, nome: nomeCarta(cartaId), onde, nota: notas.join(', ').replace('destruida', 'destruída') || null }
}

const ordenar = (l: ItemDeck[]) => l.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR') || a.onde.localeCompare(b.onde))

/** `extras`: cartas criadas ou recebidas durante a partida que hoje são do jogador. */
export function listaDoDeck(e: Estado, lado: Lado): { iniciais: ItemDeck[]; extras: ItemDeck[] } {
  const meus = new Set(e.deckInicial[lado].map((c) => c.uid))
  return {
    iniciais: ordenar(e.deckInicial[lado].map((c) => item(e, lado, c.uid, c.cartaId))),
    extras: ordenar(
      Object.values(e.cartas)
        .filter((c) => c.dono === lado && !meus.has(c.uid) && c.zona !== 'removida')
        .map((c) => item(e, lado, c.uid, c.cartaId)),
    ),
  }
}
