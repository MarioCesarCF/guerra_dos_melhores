import { describe, expect, it } from 'vitest'
import { versaoMotor } from '../../scripts/versao-motor'
import { ALFABETO, codigoDoLink, gerarCodigo, lerCodigo, montarLink } from '../../src/online/codigo'
import {
  aoSair, ausencia, AUSENCIA_MS, confirmar, depoisDaRevelacao, emAndamento, enquantoEnvia, escolher, meuLado, partidaAtual, planejar, reabrir, retomarLocal, ver,
} from '../../src/online/sessao'
import type { Local, Visao } from '../../src/online/sessao'
import type { Sala } from '../../src/online/tipos'
import type { Lado } from '../../src/motor'
import { agir, comDecks, enviar, gravar, salaPronta, salaSozinha, TURNO_VAZIO, VERSAO } from './banco'

const abrir = (s: Sala) => retomarLocal(s, null, VERSAO)
const olhar = (s: Sala, eu: Lado, local: Local = abrir(s)) => ver(s, eu, local, VERSAO)

function esperar<F extends Visao['fase']>(v: Visao, fase: F): Extract<Visao, { fase: F }> {
  expect(v.fase).toBe(fase)
  return v as Extract<Visao, { fase: F }>
}

/** Passa turnos vazios, dos dois lados, até a partida acabar. */
function ateOFim(sala: Sala): { sala: Sala; ultimo: number } {
  let s = sala
  for (let passo = 1; passo < 60; passo++) {
    for (const eu of [0, 1] as const) {
      const v = olhar(s, eu)
      if (v.fase === 'fim') return { sala: s, ultimo: passo - 1 }
      if (v.fase === 'planejando') s = enviar(s, eu, confirmar(v))
      else if (v.fase === 'escolhendo') s = enviar(s, eu, escolher(v, v.estado.aguardando!.opcoes.slice(0, v.estado.aguardando!.min)))
    }
  }
  throw new Error('não terminou')
}

describe('código de sala e convite', () => {
  it('gera 6 caracteres sem os ambíguos', () => {
    for (let i = 0; i < 200; i++) expect(gerarCodigo()).toMatch(/^[A-HJKMNP-Z2-9]{6}$/)
    expect(ALFABETO).not.toMatch(/[01OIL]/)
  })
  it('aceita minúsculas e separadores; recusa o resto', () => {
    expect(lerCodigo(' abc-d23 ')).toBe('ABCD23')
    for (const ruim of ['', 'ABC', 'ABCD234', 'ABCD20', 'ABCDI2']) expect(lerCodigo(ruim), ruim).toBeNull()
  })
  it('o link leva o código e volta', () => {
    const link = montarLink('ABCD23', 'https://exemplo.test/guerra_dos_melhores/?x=1#y')
    expect(link).toBe('https://exemplo.test/guerra_dos_melhores/?sala=ABCD23')
    expect(codigoDoLink(link)).toBe('ABCD23')
    expect(codigoDoLink('https://exemplo.test/')).toBeNull()
  })
})

describe('versão do motor', () => {
  it('é estável e chega ao app', () => {
    expect(versaoMotor()).toMatch(/^[0-9a-f]{12}$/)
    expect(__VERSAO_MOTOR__).toBe(versaoMotor())
  })
})

describe('entrada', () => {
  it('fica no lobby até os dois decks chegarem', () => {
    expect(olhar(salaSozinha(), 0)).toEqual({ fase: 'lobby', oponente: null })
    const semDeck = gravar(salaPronta(), 'partidas/1/decks/1', null)
    expect(olhar(semDeck, 0)).toEqual({ fase: 'lobby', oponente: 'Beto' })
    expect(esperar(olhar(salaPronta(), 1), 'planejando')).toMatchObject({ eu: 1, nomes: ['Ana', 'Beto'], partida: 1 })
  })
  it('reconhece o lado pelo uid e recusa estranhos', () => {
    expect([meuLado(salaPronta(), 'a'), meuLado(salaPronta(), 'b'), meuLado(salaPronta(), 'c')]).toEqual([0, 1, null])
  })
  it('versão diferente ou dado quebrado é incompatível, e dá para encerrar', () => {
    const s = salaPronta()
    expect(ver(s, 0, abrir(s), 'v2').fase).toBe('incompativel')
    let ruim = agir(agir(s, 1, 1, TURNO_VAZIO), 1, 0, { t: 'escolha', uids: [] })
    expect(olhar(ruim, 0).fase).toBe('incompativel')
    ruim = gravar(ruim, 'partidas/1/encerrada', { por: 1, motivo: 'versao' })
    expect(esperar(olhar(ruim, 0), 'encerrada').motivo).toBe('versao')
  })
})

describe('turno', () => {
  it('o rascunho fica no aparelho, sobrevive à recarga e vale só para o passo dele', () => {
    // seed em que há uma carta de custo 1 ou menos na mão inicial
    const s = Array.from({ length: 30 }, (_, i) => salaPronta(i + 1)).find((x) => tentarJogar(x))!
    const local = tentarJogar(s)!
    expect(local.rascunho.jogadas).toHaveLength(1)
    const salvo = JSON.parse(JSON.stringify(local)) as Local
    const v = esperar(ver(s, 0, retomarLocal(s, salvo, VERSAO), VERSAO), 'planejando')
    expect(v.estado.jogadores[0].jogadas).toEqual(local.rascunho.jogadas)
    expect(planejar(v, local, { tipo: 'desfazer', jogador: 0 }).rascunho.jogadas).toEqual([])
    expect(() => planejar(v, local, { tipo: 'jogar', jogador: 1, uid: 'x', local: 0 })).toThrow()

    const depois = agir(enviar(s, 0, confirmar(v)), 1, 1, TURNO_VAZIO)
    const proximo = ver(depois, 0, { ...local, visto: 1 }, VERSAO)
    if (proximo.fase === 'planejando') expect(proximo.estado.jogadores[0].jogadas).toEqual([])
  })

  it('quem confirma espera vendo as próprias jogadas; o outro só sabe que ele confirmou', () => {
    const s = Array.from({ length: 30 }, (_, i) => salaPronta(i + 1)).find((x) => tentarJogar(x))!
    const v = ver(s, 0, tentarJogar(s)!, VERSAO)
    const s2 = enviar(s, 0, confirmar(v))
    const meu = esperar(olhar(s2, 0), 'aguardando')
    expect(meu.motivo).toBe('turno')
    expect(meu.estado.jogadores[0].jogadas).toHaveLength(1)
    const dele = esperar(olhar(s2, 1), 'planejando')
    expect(dele.oponenteConfirmou).toBe(true)
    expect(dele.estado.jogadores[0]).toMatchObject({ jogadas: [], confirmou: false })
  })

  it('desfazer a confirmação devolve as jogadas, mesmo sem rascunho no aparelho', () => {
    const s = Array.from({ length: 30 }, (_, i) => salaPronta(i + 1)).find((x) => tentarJogar(x))!
    const v = ver(s, 0, tentarJogar(s)!, VERSAO)
    const s2 = enviar(s, 0, confirmar(v))
    const local = reabrir(olhar(s2, 0), abrir(s2))
    const s3 = gravar(s2, 'partidas/1/acoes', null)
    expect(esperar(olhar(s3, 0, local), 'planejando').estado.jogadores[0].jogadas).toHaveLength(1)
    expect(esperar(olhar(s3, 1), 'planejando').oponenteConfirmou).toBe(false)
    expect(() => reabrir(olhar(s3, 0, local), local)).toThrow()
  })

  it('a revelação espera a minha confirmação chegar ao servidor', () => {
    const s = agir(agir(salaPronta(), 1, 0, TURNO_VAZIO), 1, 1, TURNO_VAZIO)
    const local = abrir(salaPronta())
    expect(olhar(s, 1, local).fase).toBe('revelando')
    expect(olhar(enquantoEnvia(s, 1, { partida: 1, passo: 1 }), 1, local).fase).toBe('aguardando')
  })

  it('revelações atrasadas aparecem uma a uma', () => {
    let s = salaPronta()
    let local = abrir(s)
    for (const passo of [1, 2]) s = agir(agir(s, passo, 0, TURNO_VAZIO), passo, 1, TURNO_VAZIO)
    for (const passo of [1, 2]) {
      const v = esperar(olhar(s, 0, local), 'revelando')
      expect(v.passo).toBe(passo)
      expect(v.quadros.at(-1)!.turno).toBe(passo + 1)
      local = depoisDaRevelacao(v, local)
    }
    expect(olhar(s, 0, local).fase).toBe('planejando')
  })

  function tentarJogar(s: Sala): Local | null {
    const v = olhar(s, 0)
    if (v.fase !== 'planejando') return null
    for (const uid of v.estado.jogadores[0].mao) for (const l of [0, 1, 2]) {
      try {
        return planejar(v, abrir(s), { tipo: 'jogar', jogador: 0, uid, local: l })
      } catch {
        /* cara demais: tenta outra */
      }
    }
    return null
  }
})

describe('fim da partida', () => {
  it('desistir dá a vitória ao outro, mesmo depois de ter confirmado', () => {
    const s = gravar(agir(salaPronta(), 1, 0, TURNO_VAZIO), 'partidas/1/desistencia/0', true)
    for (const eu of [0, 1] as const) {
      expect(esperar(olhar(s, eu), 'fim').estado.resultado).toMatchObject({ vencedor: 1, motivo: 'desistencia' })
    }
  })

  it('os dois desistindo encerra sem resultado', () => {
    const s = gravar(salaPronta(), 'partidas/1/desistencia', { 0: true, 1: true })
    expect(esperar(olhar(s, 0), 'encerrada').motivo).toBe('desistencia-dupla')
  })

  it('o resultado do jogo vale mais que desistência ou encerramento simultâneos', () => {
    const { sala } = ateOFim(salaPronta())
    const normal = esperar(olhar(sala, 0), 'fim').estado
    let s = gravar(sala, 'partidas/1/desistencia/0', true)
    s = gravar(s, 'partidas/1/encerrada', { por: 1, motivo: 'ausencia' })
    expect(esperar(olhar(s, 1), 'fim').estado).toEqual(normal)
    expect(normal.resultado!.motivo).toBe('normal')
  })

  it('encerrar por ausência só depois de 5 minutos', () => {
    const s = gravar(salaPronta(), 'presenca/1', { online: false, em: 1000 })
    expect(ausencia(s, 0, 1000 + AUSENCIA_MS - 1)).toBe('desconectado')
    expect(ausencia(s, 0, 1000 + AUSENCIA_MS)).toBe('pode-encerrar')
    expect(ausencia(s, 1, 1e12)).toBe('presente')
    expect(ausencia(gravar(s, 'presenca/1/online', true), 0, 1e12)).toBe('presente')
    const fim = gravar(s, 'partidas/1/encerrada', { por: 0, motivo: 'ausencia' })
    expect(esperar(olhar(fim, 1), 'encerrada').motivo).toBe('ausencia')
  })
})

describe('revanche e saída', () => {
  it('sabe se largar a sala agora seria desistir', () => {
    expect(emAndamento(salaSozinha())).toBe(0)
    expect(emAndamento(salaPronta())).toBe(1)
    expect(emAndamento(gravar(salaPronta(), 'partidas/1/desistencia/1', true))).toBe(0)
    expect(emAndamento(gravar(salaPronta(), 'partidas/1/encerrada', { por: 0, motivo: 'ausencia' }))).toBe(0)
    expect(emAndamento(ateOFim(salaPronta()).sala)).toBe(0)
  })

  it('começa quando os dois aceitam, zerando o que era da partida anterior', () => {
    let s = gravar(salaPronta(), 'partidas/1/desistencia/1', true)
    const local: Local = { ...abrir(s), rascunho: { passo: 1, jogadas: [{ tipo: 'jogar', uid: 'c1', local: 0 }] } }
    expect(esperar(olhar(s, 0), 'fim').revanche).toBe('nao')
    const completa = comDecks(s, 2, 50)
    s = gravar(completa, 'partidas/2/decks/1', null)
    expect(partidaAtual(s)).toBe(1)
    expect(esperar(olhar(s, 0), 'fim').revanche).toBe('eu')
    expect(esperar(olhar(s, 1), 'fim').revanche).toBe('oponente')
    const v = esperar(olhar(completa, 0, local), 'planejando')
    expect(v).toMatchObject({ partida: 2, passo: 1 })
    expect(v.estado.jogadores[0].jogadas).toEqual([])
  })

  it('quem sai por último apaga a sala; sem oponente não há revanche', () => {
    const s = gravar(salaPronta(), 'partidas/1/desistencia/1', true)
    expect(aoSair(salaSozinha(), 0)).toBe('apagar')
    expect(aoSair(s, 0)).toBe('marcar')
    const saiu = gravar(s, 'saiu/1', true)
    expect(aoSair(saiu, 0)).toBe('apagar')
    expect(esperar(olhar(saiu, 0), 'fim').revanche).toBe('indisponivel')
  })
})
