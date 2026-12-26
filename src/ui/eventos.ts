// Texto dos eventos do motor, para a revelação e o painel de depuração.
import { nomeCarta, nomeLocalVisivel } from './arte'
import type { Estado, Evento } from '../motor'

/** Frase do evento, ou null se não deve aparecer (compras são privadas). */
export function descrever(e: Estado, ev: Evento, nomes: [string, string]): string | null {
  const carta = (uid: string) => {
    const c = e.cartas[uid]
    return c ? nomeCarta(c.cartaId) : uid
  }
  const local = (i: number) => (e.locais[i] ? nomeLocalVisivel(e, i) : `local ${i + 1}`)
  switch (ev.t) {
    case 'turno': return `Turno ${ev.turno}`
    case 'localRevelado': return `Local revelado: ${local(ev.local)}`
    case 'revelou': return `${carta(ev.uid)} foi revelado`
    case 'ocultou': return `Uma carta de ${nomes[e.cartas[ev.uid]?.dono ?? 0]} ficou oculta`
    case 'moveu': return ev.para < 0 ? `${carta(ev.uid)} voltou para a mão` : `${carta(ev.uid)} foi para ${local(ev.para)}`
    case 'destruiu': return `${carta(ev.uid)} foi destruído`
    case 'descartou': return `${carta(ev.uid)} foi descartado`
    case 'criou': return `${carta(ev.uid)} entrou em jogo`
    case 'poder': return `${carta(ev.uid)} ${ev.valor >= 0 ? '+' : ''}${ev.valor} de Poder`
    case 'transformou': return `${carta(ev.uid)} virou ${nomeCarta(ev.em)}`
    case 'mirou': return `${nomeCarta(ev.carta)} mirou em ${ev.alvos.map(carta).join(' e ')}`
    case 'comprou': return null
    case 'localRemovido': return `${local(ev.local)} saiu da partida`
    case 'trocouLocais': return `${local(ev.a)} e ${local(ev.b)} trocaram de lugar`
    case 'fim':
      return ev.vencedor === null ? 'Fim da partida: empate' : `Fim da partida: ${nomes[ev.vencedor]} venceu`
  }
}

/** Uids que o evento destaca na mesa. */
export function uidDoEvento(ev: Evento): string | null {
  if (ev.t === 'mirou') return ev.de
  return 'uid' in ev ? ev.uid : null
}
