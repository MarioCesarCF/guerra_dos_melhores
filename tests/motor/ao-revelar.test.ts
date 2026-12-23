import { describe, expect, it } from 'vitest'
import { aplicar, custo } from '../../src/motor'
import { cena, de, joga, p } from './cena'
import { noLocal } from '../../src/motor/nucleo'
import { ateTurno, naMao, noCampo, noDeck, turno } from './util'

describe('Ao Revelar: Poder e alvos', () => {
  it('Sanji: +1 às suas cartas nos outros locais', () => {
    const e = cena()
    const a = noCampo(e, 0, 'alvida', 1)
    const b = noCampo(e, 0, 'alvida', 0)
    const [s] = joga(e, 0, 'sanji', 0)
    expect([p(s, a), p(s, b)]).toEqual([4, 3])
  })

  it('Boa Hancock: destrói carta do oponente aqui com custo até 3', () => {
    const e = cena()
    const barata = noCampo(e, 1, 'alvida', 0)
    const cara = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'boa-hancock', 0)
    expect(de(s, barata).zona).toBe('descarte')
    expect(de(s, cara).zona).toBe('campo')
  })

  it('Nami: devolve carta do oponente à mão com +1 de custo (máximo 6)', () => {
    const e = cena()
    const alvo = noCampo(e, 1, 'alvida', 0)
    const [s] = joga(e, 0, 'nami', 0)
    expect(de(s, alvo).zona).toBe('mao')
    expect(custo(s, alvo)).toBe(1)
  })

  it('Franky: some e a carta sua no local ganha o Poder atual dele + 2', () => {
    const e = cena()
    const alvo = noCampo(e, 0, 'alvida', 0)
    const [s, franky] = joga(e, 0, 'franky', 0)
    expect(de(s, franky).zona).toBe('removida')
    expect(p(s, alvo)).toBe(3 + 4 + 2)
  })

  it('Zoro: destrói carta do oponente com Poder 5 ou mais', () => {
    const e = cena()
    const fraca = noCampo(e, 1, 'alvida', 0)
    const forte = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'zoro', 0)
    expect([de(s, fraca).zona, de(s, forte).zona]).toEqual(['campo', 'descarte'])
  })

  it('Usopp −3, Shu −2 em duas, Pudding vira 0', () => {
    let e = cena()
    const a = noCampo(e, 1, 'oars', 0)
    ;[e] = joga(e, 0, 'usopp', 0)
    expect(p(e, a)).toBe(10)
    const b = noCampo(e, 1, 'oars', 1)
    const c = noCampo(e, 1, 'oars', 1)
    ;[e] = joga(e, 0, 'shu', 1)
    expect([p(e, b), p(e, c)]).toEqual([11, 11])
    const d = noCampo(e, 1, 'oars', 2)
    ;[e] = joga(e, 0, 'pudding', 2)
    expect(p(e, d)).toBe(0)
  })

  it('Rob Lucci: +4 se o oponente jogou aqui neste turno', () => {
    const e = cena()
    const lucci = naMao(e, 0, 'rob-lucci')
    const op = naMao(e, 1, 'alvida')
    const s = turno(e, [[lucci, 0]], [[op, 0]])
    expect(p(s, lucci)).toBe(6)
    const e2 = cena()
    const [s2, l2] = joga(e2, 0, 'rob-lucci', 0)
    expect(p(s2, l2)).toBe(2)
  })

  it('Fujitora: troca custo e Poder das outras cartas do local, dos dois lados', () => {
    const e = cena()
    const minha = noCampo(e, 0, 'oars', 0) // 5/13
    const dele = noCampo(e, 1, 'alvida', 0) // 0/3
    const [s, f] = joga(e, 0, 'fujitora', 0)
    expect([custo(s, minha), p(s, minha)]).toEqual([13, 5])
    expect([custo(s, dele), p(s, dele)]).toEqual([3, 0])
    expect(p(s, f)).toBe(7)
  })

  it('Akainu destrói uma carta aleatória do oponente aqui', () => {
    const e = cena()
    const a = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'akainu', 0)
    expect(de(s, a).zona).toBe('descarte')
  })

  it('Yamato: +1 por carta do oponente aqui; Katakuri dobra', () => {
    let e = cena()
    noCampo(e, 1, 'alvida', 0)
    noCampo(e, 1, 'alvida', 0)
    let y: string
    ;[e, y] = joga(e, 0, 'yamato', 0)
    expect(p(e, y)).toBe(7)
    let k: string
    ;[e, k] = joga(e, 0, 'katakuri', 1)
    expect(p(e, k)).toBe(8)
  })

  it('Jaguar: +2 às suas outras cartas aqui; Oden: +3 em duas suas', () => {
    let e = cena()
    const a = noCampo(e, 0, 'alvida', 0)
    ;[e] = joga(e, 0, 'jaguar-d-saul', 0)
    expect(p(e, a)).toBe(5)
    const e2 = cena()
    const b = noCampo(e2, 0, 'alvida', 1)
    const c = noCampo(e2, 0, 'alvida', 2)
    const [s] = joga(e2, 0, 'oden', 0)
    expect([p(s, b), p(s, c)]).toEqual([6, 6])
  })

  it('Wapol destrói até 3 de Poder aqui (os dois lados) e soma o Poder delas', () => {
    const e = cena()
    const minha = noCampo(e, 0, 'alvida', 0)
    const dele = noCampo(e, 1, 'alvida', 0)
    const forte = noCampo(e, 1, 'oars', 0)
    const [s, w] = joga(e, 0, 'wapol', 0)
    expect([de(s, minha).zona, de(s, dele).zona, de(s, forte).zona]).toEqual(['descarte', 'descarte', 'campo'])
    expect(p(s, w)).toBe(2 + 6)
  })

  it('Rebeca destrói cartas com Poder menor que o dela, dos dois lados', () => {
    const e = cena()
    const a = noCampo(e, 0, 'alvida', 0)
    const b = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'rebeca', 0)
    expect([de(s, a).zona, de(s, b).zona]).toEqual(['descarte', 'campo'])
  })

  it('Moria: −2 em cada outra carta do oponente aqui e ganha o que tirou', () => {
    const e = cena()
    const a = noCampo(e, 1, 'oars', 0)
    const b = noCampo(e, 1, 'alvida', 0)
    const [s, m] = joga(e, 0, 'moria', 0)
    expect([p(s, a), p(s, b), p(s, m)]).toEqual([11, 1, 6])
  })
})

describe('Ao Revelar: mão, deck e energia', () => {
  it('Ace compra uma carta que custa 2 a menos', () => {
    const e = cena()
    const topo = noDeck(e, 0, 'oars')
    const [s] = joga(e, 0, 'ace', 0)
    expect(de(s, topo).zona).toBe('mao')
    expect(custo(s, topo)).toBe(3)
  })

  it('Aokiji: +1 de custo na mão do oponente, sem passar de 6', () => {
    const e = cena()
    const a = naMao(e, 1, 'alvida')
    const b = naMao(e, 1, 'newgate')
    const [s] = joga(e, 0, 'aokiji', 0)
    expect([custo(s, a), custo(s, b)]).toEqual([1, 6])
  })

  it('Enel: +2 de energia no próximo turno', () => {
    const e = cena()
    const [s] = joga(e, 0, 'enel', 0)
    expect(s.jogadores[0].energia).toBe(s.turno + 2)
    expect(s.jogadores[1].energia).toBe(s.turno)
  })

  it('Kizaru descarta o topo do deck do oponente e ganha o Poder dela', () => {
    const e = cena()
    const topo = noDeck(e, 1, 'oars')
    // o oponente compra no início do turno seguinte, então põe outra por cima depois
    const [s, k] = joga(e, 0, 'kizaru', 0)
    expect(de(s, topo).zona).toBe('descarte')
    expect(p(s, k)).toBe(4 + 13)
  })

  it('Chopper embaralha uma Rumble Ball; Roger embaralha o One Piece e a partida vai a 7 turnos', () => {
    let e = cena()
    ;[e] = joga(e, 0, 'chopper', 0)
    const ids = (uids: string[]) => uids.map((u) => e.cartas[u]!.cartaId)
    expect([...ids(e.jogadores[0].deck), ...ids(e.jogadores[0].mao)]).toContain('rumble-ball')
    ;[e] = joga(e, 0, 'roger', 1)
    expect(e.turnoFinal).toBe(7)
    expect([...ids(e.jogadores[0].deck), ...ids(e.jogadores[0].mao)]).toContain('one-piece')
  })

  it('Arlong embaralha 2 Homens Peixe no deck do oponente', () => {
    const e = cena()
    const [s] = joga(e, 0, 'arlong', 0)
    const ids = [...s.jogadores[1].deck, ...s.jogadores[1].mao].map((u) => s.cartas[u]!.cartaId)
    expect(ids.filter((i) => i === 'homem-peixe')).toHaveLength(2)
  })

  it('Sabo descarta até 2 cartas escolhidas e ganha o Poder delas', () => {
    let e = cena()
    const sabo = naMao(e, 0, 'sabo')
    const a = naMao(e, 0, 'oars')
    e = aplicar(e, { tipo: 'jogar', jogador: 0, uid: sabo, local: 0 })
    e = aplicar(aplicar(e, { tipo: 'confirmar', jogador: 0 }), { tipo: 'confirmar', jogador: 1 })
    expect(e.aguardando).toMatchObject({ jogador: 0, tipo: 'descartar', min: 0, max: 2 })
    e = aplicar(e, { tipo: 'escolher', jogador: 0, uids: [a] })
    expect(e.aguardando).toBeNull()
    expect(p(e, sabo)).toBe(13)
    expect(de(e, a)).toMatchObject({ zona: 'descarte', saida: 'descartada' })
  })
})

describe('Ao Revelar: criar cartas', () => {
  it('Crocodile enche de Areia os espaços vazios dos dois lados', () => {
    const e = cena()
    noCampo(e, 1, 'alvida', 0)
    const [s] = joga(e, 0, 'crocodile', 0)
    const areias = Object.values(s.cartas).filter((c) => c.cartaId === 'areia' && c.local === 0)
    expect(areias.filter((c) => c.dono === 0)).toHaveLength(3)
    expect(areias.filter((c) => c.dono === 1)).toHaveLength(3)
  })

  it('Kaido põe Pirata Bestial nos outros locais; Buggy põe Mini Buggy do lado do oponente', () => {
    let e = cena()
    ;[e] = joga(e, 0, 'kaido', 0)
    const piratas = Object.values(e.cartas).filter((c) => c.cartaId === 'pirata-bestial')
    expect(piratas.map((c) => c.local).sort()).toEqual([1, 2])
    ;[e] = joga(e, 0, 'buggy', 1)
    const mini = Object.values(e.cartas).find((c) => c.cartaId === 'mini-buggy')!
    expect(mini).toMatchObject({ dono: 1, local: 1 })
  })

  it('Shirahoshi, Sentomaru: criam no mesmo local', () => {
    let e = cena()
    ;[e] = joga(e, 0, 'shirahoshi', 2)
    ;[e] = joga(e, 0, 'sentomaru', 2)
    const ids = Object.values(e.cartas).filter((c) => c.local === 2).map((c) => c.cartaId)
    expect(ids).toEqual(expect.arrayContaining(['rei-dos-mares', 'pacifista']))
  })

  it('Marco invoca as descartadas, não as destruídas', () => {
    const e = cena()
    const desc = naMao(e, 0, 'oars')
    e.jogadores[0].mao = e.jogadores[0].mao.filter((u) => u !== desc)
    e.cartas[desc] = { ...e.cartas[desc]!, zona: 'descarte', saida: 'descartada' }
    e.jogadores[0].descarte.push(desc)
    const destr = naMao(e, 0, 'zoro')
    e.jogadores[0].mao = e.jogadores[0].mao.filter((u) => u !== destr)
    e.cartas[destr] = { ...e.cartas[destr]!, zona: 'descarte', saida: 'destruida' }
    e.jogadores[0].descarte.push(destr)
    const [s] = joga(e, 0, 'marco', 0)
    expect(de(s, desc).zona).toBe('campo')
    expect(de(s, destr).zona).toBe('descarte')
  })

  it('Marco: a invocada dispara o Ao Revelar (F3)', () => {
    const e = cena()
    const sanji = naMao(e, 0, 'sanji')
    e.jogadores[0].mao = e.jogadores[0].mao.filter((u) => u !== sanji)
    e.cartas[sanji] = { ...e.cartas[sanji]!, zona: 'descarte', saida: 'descartada' }
    e.jogadores[0].descarte.push(sanji)
    const [s, marco] = joga(e, 0, 'marco', 0)
    const outroLocal = s.cartas[sanji]!.local !== s.cartas[marco]!.local
    expect(p(s, marco)).toBe(outroLocal ? 4 : 3)
  })
})

describe('Ao Revelar: mover, roubar e transformar', () => {
  it('Sunny move as outras cartas suas do local (a Sunny fica) e elas ganham +2', () => {
    const e = cena()
    const a = noCampo(e, 0, 'alvida', 0)
    const b = noCampo(e, 0, 'alvida', 0)
    const fora = noCampo(e, 0, 'alvida', 1) // de outro local: não é afetada
    const [s, sunny] = joga(e, 0, 'sunny', 0)
    expect(de(s, a).local).not.toBe(0)
    expect(de(s, b).local).not.toBe(0)
    expect(de(s, sunny).local).toBe(0)
    expect(p(s, sunny)).toBe(4)
    expect([p(s, a), p(s, b), p(s, fora)]).toEqual([5, 5, 3])
  })

  it('Sunny: sem espaço em outro local a carta fica e não ganha +2', () => {
    const e = cena()
    const a = noCampo(e, 0, 'alvida', 0)
    for (const l of [1, 2]) for (let i = 0; i < 4; i++) noCampo(e, 0, 'alvida', l)
    const [s] = joga(e, 0, 'sunny', 0)
    expect(de(s, a).local).toBe(0)
    expect(p(s, a)).toBe(3)
  })

  it('Dragon move as cartas do oponente deste local para outros', () => {
    const e = cena()
    const a = noCampo(e, 1, 'alvida', 0)
    const [s] = joga(e, 0, 'dragon', 0)
    expect(de(s, a).local).not.toBe(0)
  })

  it('Doflamingo puxa uma carta do oponente; com o lado cheio, não puxa', () => {
    const e = cena()
    const a = noCampo(e, 1, 'oars', 0)
    const [s] = joga(e, 0, 'doflamingo', 0)
    expect(de(s, a).dono).toBe(0)
    const e2 = cena()
    const b = noCampo(e2, 1, 'oars', 0)
    for (let i = 0; i < 3; i++) noCampo(e2, 0, 'alvida', 0)
    const [s2] = joga(e2, 0, 'doflamingo', 0)
    expect(de(s2, b).dono).toBe(1)
  })

  it('Sugar transforma em Boneco as cartas com Poder até 4 no local, menos ela', () => {
    const e = cena()
    const a = noCampo(e, 1, 'alvida', 0)
    const b = noCampo(e, 1, 'oars', 0)
    const [s, sugar] = joga(e, 0, 'sugar', 0)
    expect([de(s, a).cartaId, de(s, b).cartaId, de(s, sugar).cartaId]).toEqual(['boneco', 'oars', 'sugar'])
  })

  it('Bon Clay descarta uma carta da mão do oponente e vira cópia, disparando o Ao Revelar', () => {
    const e = cena()
    e.jogadores[1].mao = []
    noCampo(e, 0, 'alvida', 1)
    naMao(e, 1, 'sanji')
    const outra = noCampo(e, 0, 'alvida', 2)
    const [s, bon] = joga(e, 0, 'bon-clay', 0)
    expect(de(s, bon).cartaId).toBe('sanji')
    expect(p(s, bon)).toBe(3)
    expect(p(s, outra)).toBe(4) // Ao Revelar do Sanji copiado
  })

  it('Rumble Ball transforma o seu Chopper (em qualquer local) em Monster Point', () => {
    const e = cena()
    const chopper = noCampo(e, 0, 'chopper', 2)
    const doOutro = noCampo(e, 1, 'chopper', 2)
    const [s, rb] = joga(e, 0, 'rumble-ball', 0)
    expect(de(s, chopper).cartaId).toBe('monster-point')
    expect(de(s, doOutro).cartaId).toBe('chopper')
    expect(de(s, rb).zona).toBe('removida')
    const [s2, rb2] = joga(cena(), 0, 'rumble-ball', 0)
    expect(de(s2, rb2).zona).toBe('campo') // sem Chopper não faz nada
  })

  it('Big Mom remove outro local: cartas dele destruídas e a mesa fica com 2 locais', () => {
    const e = cena()
    const a = noCampo(e, 1, 'oars', 1)
    const b = noCampo(e, 1, 'oars', 2)
    const [s] = joga(e, 0, 'big-mom', 0)
    expect(s.locais.filter((l) => l.removido)).toHaveLength(1)
    expect([de(s, a).zona, de(s, b).zona].filter((z) => z === 'descarte')).toHaveLength(1)
  })

  describe('Big Mom: as cartas do local removido contam como destruídas', () => {
    /** Só o local 1 pode ser removido: o 2 já saiu. Sobra o 0, onde a Big Mom entra. */
    const mesa = () => {
      const e = cena()
      e.locais[2]!.removido = true
      return e
    }

    it('Brook e Blueno voltam em outro local; Jozu não volta sozinho', () => {
      const e = mesa()
      const brook = noCampo(e, 1, 'brook', 1)
      const blueno = noCampo(e, 1, 'blueno', 1)
      const jozu = noCampo(e, 1, 'jozu', 1)
      const [s] = joga(e, 0, 'big-mom', 0)
      expect(s.locais[1]).toMatchObject({ removido: true })
      expect(s.locais[1]).not.toHaveProperty('caindo')
      expect(de(s, brook)).toMatchObject({ zona: 'campo', local: 0 })
      expect(p(s, brook)).toBe(6)
      expect(de(s, blueno)).toMatchObject({ zona: 'campo', local: 0 })
      expect(p(s, blueno)).toBe(6)
      expect(de(s, jozu).zona).toBe('descarte')
    })

    it('sem espaço nos outros locais, ninguém volta', () => {
      const e = mesa()
      for (let i = 0; i < 4; i++) noCampo(e, 1, 'oars', 0)
      const uids = ['brook', 'blueno', 'alvida'].map((id) => noCampo(e, 1, id, 1))
      const [s] = joga(e, 0, 'big-mom', 0)
      expect(uids.map((u) => de(s, u).zona)).toEqual(['descarte', 'descarte', 'descarte'])
    })

    it('Mansherry em outro local traz de volta as cartas do dono, inclusive o Jozu, com +2', () => {
      const e = mesa()
      noCampo(e, 1, 'mansherry', 0)
      const jozu = noCampo(e, 1, 'jozu', 1)
      const doOutro = noCampo(e, 0, 'oars', 1)
      const [s] = joga(e, 0, 'big-mom', 0)
      expect(de(s, jozu)).toMatchObject({ zona: 'campo', local: 0 })
      expect(p(s, jozu)).toBe(8)
      expect(de(s, doOutro).zona).toBe('descarte')
    })

    it('Mansherry no local removido salva só quem entrou antes dela, e nunca a si mesma', () => {
      const e = mesa()
      const antes = noCampo(e, 1, 'alvida', 1)
      const mansherry = noCampo(e, 1, 'mansherry', 1)
      const depois = noCampo(e, 1, 'alvida', 1)
      const [s] = joga(e, 0, 'big-mom', 0)
      expect([antes, mansherry, depois].map((u) => de(s, u).zona)).toEqual(['campo', 'descarte', 'descarte'])
    })

    it('carta movida para o local depois da Mansherry fica atrás dela e não é salva', () => {
      const e = mesa()
      const koby = noCampo(e, 1, 'koby', 0) // entrou em campo antes da Mansherry
      const antes = noCampo(e, 1, 'alvida', 1)
      noCampo(e, 1, 'mansherry', 1)
      const s1 = aplicar(e, { tipo: 'mover', jogador: 1, uid: koby, local: 1 })
      const s2 = turno(s1)
      expect(de(s2, koby).local).toBe(1)
      const [s] = joga(s2, 0, 'big-mom', 0)
      expect([koby, antes].map((u) => de(s, u).zona)).toEqual(['descarte', 'campo'])
    })

    it('carta ainda virada não volta, nem com a Mansherry', () => {
      for (const estado of [{ revelada: false }, { oculta: true }]) {
        const e = mesa()
        noCampo(e, 1, 'mansherry', 0)
        const uids = ['alvida', 'brook', 'blueno'].map((id) => noCampo(e, 1, id, 1))
        for (const u of uids) Object.assign(de(e, u), estado)
        const [s] = joga(e, 0, 'big-mom', 0)
        expect(uids.map((u) => de(s, u).zona)).toEqual(['descarte', 'descarte', 'descarte'])
      }
    })

    it('Ivankov destruído com o local dá +2 às outras cartas do dono', () => {
      const e = mesa()
      const a = noCampo(e, 1, 'oars', 0)
      noCampo(e, 1, 'ivankov', 1)
      const era = p(e, a)
      const [s] = joga(e, 0, 'big-mom', 0)
      expect(p(s, a)).toBe(era + 2)
    })
  })

  it('Onigashima: a movida ocupa o próximo espaço; a Mansherry salva as duas da frente, morre, e elas não morrem de novo', () => {
    const e = cena(['onigashima', 'ruinas', 'ruinas'])
    const koby = noCampo(e, 1, 'koby', 1)
    const primeira = noCampo(e, 1, 'alvida', 0)
    let s = turno(aplicar(e, { tipo: 'mover', jogador: 1, uid: koby, local: 0 }))
    expect(noLocal(s, 0, 1).map((c) => c.uid)).toEqual([primeira, koby]) // 2ª posição
    const mansherry = noCampo(s, 1, 'mansherry', 0)
    expect(noLocal(s, 0, 1).map((c) => c.uid)).toEqual([primeira, koby, mansherry])
    const poderes = [p(s, primeira), p(s, koby)]
    s = ateTurno(s, 5)
    expect(s.locais[0]!.cartaId).toBe('ruinas')
    expect(noLocal(s, 0, 1).map((c) => c.uid)).toEqual([primeira, koby])
    expect([p(s, primeira), p(s, koby)]).toEqual(poderes.map((x) => x + 2)) // voltaram uma vez só
    expect(de(s, mansherry).zona).toBe('descarte')
  })

  it('Kuma: mãos voltam ao deck; oponente compra mão−1 e o dono compra mão+1', () => {
    const e = cena()
    for (let i = 0; i < 3; i++) naMao(e, 1, 'oars')
    for (let i = 0; i < 2; i++) naMao(e, 0, 'oars')
    const mao1 = e.jogadores[1].mao.length
    const [s, kuma] = joga(e, 0, 'kuma', 0)
    expect(de(s, kuma).zona).toBe('campo')
    // mão − 1 pela Kuma, +1 da compra de fim de turno
    expect(s.jogadores[1].mao.length).toBe(Math.max(0, mao1 - 1) + 1)
    expect(s.jogadores[0].mao.length).toBeGreaterThan(0)
  })

  it('Hina: a próxima carta do oponente jogada aqui fica com Poder 0', () => {
    let e = cena()
    ;[e] = joga(e, 0, 'hina', 0)
    let o: string
    ;[e, o] = joga(e, 1, 'oars', 0)
    expect(p(e, o)).toBe(0)
    let o2: string
    ;[e, o2] = joga(e, 1, 'oars', 0)
    expect(p(e, o2)).toBe(13)
  })

  it('Sengoku: o oponente não pode jogar aqui no próximo turno', () => {
    let e = cena()
    ;[e] = joga(e, 0, 'sengoku', 0)
    const u = naMao(e, 1, 'alvida')
    expect(() => aplicar(e, { tipo: 'jogar', jogador: 1, uid: u, local: 0 })).toThrow('Sengoku')
    expect(() => aplicar(e, { tipo: 'jogar', jogador: 1, uid: u, local: 1 })).not.toThrow()
  })
})

describe('Yamato (F5)', () => {
  it('conta as cartas do oponente no local, inclusive as viradas', () => {
    const e = cena()
    noCampo(e, 1, 'alvida', 0)
    const virada = noCampo(e, 1, 'alvida', 0)
    e.cartas[virada]!.revelada = false
    e.cartas[virada]!.oculta = true
    const [s, y] = joga(e, 0, 'yamato', 0)
    expect(p(s, y)).toBe(7)
  })
})
