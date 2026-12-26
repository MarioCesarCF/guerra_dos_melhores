// Habilidades dos personagens e tokens, uma entrada por id do cartas.csv.
// Regras de cada carta: docs/regras.md, seção "Como ler cada carta".
import { cartaDeJogo } from '../dados'
import {
  colocar, comprar, criar, definir, descartar, destruir, embaralharNoDeck, moverAleatorio, paraMao,
  somar, transformar, voltarAoCampo,
} from '../efeitos'
import {
  ativa, custo, espacos, inst, localADireita, locaisAtivos, noLocal, novaCarta, outro, podeEntrar,
  poder, poderPermanente, temHabilidade, visiveis,
} from '../nucleo'
import type { CartaInst, Estado } from '../tipos'
import { revelar } from '../resolucao'
import { habilidade as registrada, registrar } from './registro'
import type { Ctx } from './registro'

const oponentesAqui = (e: Estado, c: CartaInst) => visiveis(e, c.local!, outro(c.dono))
const outrasAqui = (e: Estado, c: CartaInst) => visiveis(e, c.local!).filter((o) => o.uid !== c.uid)
const minhasOutras = (e: Estado, c: CartaInst) => visiveis(e, undefined, c.dono).filter((o) => o.uid !== c.uid)

/** Sorteia `n` cartas entre `lista` (o Vegapunk do dono transforma em escolha). */
function sortearCartas(ctx: Ctx, c: CartaInst, lista: CartaInst[], n: number): CartaInst[] {
  const escolhidas = ctx.aleatorios(c.dono, lista.map((o) => o.uid), n, c.cartaId).map((u) => inst(ctx.e, u))
  // só para a tela; as da mão (Bon Clay) são secretas e ficam de fora
  const alvos = escolhidas.filter((o) => o.zona === 'campo').map((o) => o.uid)
  if (alvos.length) ctx.e.log.push({ t: 'mirou', de: c.uid, carta: c.cartaId, alvos })
  return escolhidas
}

/** Aumenta o custo de uma carta em +1, sem passar de 6. */
function encarecer(c: CartaInst): void {
  const base = (c.custoFixo ?? cartaDeJogo(c.cartaId).custo) + c.custoMod
  if (base < 6) c.custoMod++
}

const opJogouAqui = (e: Estado, c: CartaInst) =>
  e.jogadores[outro(c.dono)].jogadas.some((j) => j.tipo === 'jogar' && j.local === c.local)

// ---------- Ao Revelar ----------

registrar('sanji', {
  aoRevelar(ctx, c) {
    for (const o of visiveis(ctx.e, undefined, c.dono)) if (o.local !== c.local) somar(ctx, o, 1, c.cartaId)
  },
})

registrar('boa-hancock', {
  aoRevelar(ctx, c) {
    const alvos = oponentesAqui(ctx.e, c).filter((o) => custo(ctx.e, o.uid) <= 3)
    for (const o of sortearCartas(ctx, c, alvos, 1)) destruir(ctx, o)
  },
})

registrar('nami', {
  aoRevelar(ctx, c) {
    for (const o of sortearCartas(ctx, c, oponentesAqui(ctx.e, c), 1)) {
      ctx.e.log.push({ t: 'moveu', uid: o.uid, de: c.local!, para: -1 })
      paraMao(ctx, o)
      encarecer(o)
    }
  },
})

registrar('franky', {
  aoRevelar(ctx, c) {
    const [alvo] = sortearCartas(ctx, c, visiveis(ctx.e, c.local!, c.dono).filter((o) => o.uid !== c.uid), 1)
    if (!alvo) return
    const bonus = poder(ctx.e, c.uid) + 2
    c.zona = 'removida'
    c.local = null
    somar(ctx, alvo, bonus, c.cartaId)
  },
})

registrar('zoro', {
  aoRevelar(ctx, c) {
    const alvos = oponentesAqui(ctx.e, c).filter((o) => poder(ctx.e, o.uid) >= 5)
    for (const o of sortearCartas(ctx, c, alvos, 1)) destruir(ctx, o)
  },
})

registrar('usopp', {
  aoRevelar(ctx, c) {
    for (const o of sortearCartas(ctx, c, oponentesAqui(ctx.e, c), 1)) somar(ctx, o, -3, c.cartaId)
  },
})

registrar('rob-lucci', {
  aoRevelar(ctx, c) {
    if (opJogouAqui(ctx.e, c)) somar(ctx, c, 4, c.cartaId)
  },
})

registrar('fujitora', {
  aoRevelar(ctx, c) {
    for (const o of outrasAqui(ctx.e, c)) {
      const p = poder(ctx.e, o.uid)
      const k = (o.custoFixo ?? cartaDeJogo(o.cartaId).custo) + o.custoMod
      o.custoFixo = Math.max(0, p)
      o.custoMod = 0
      definir(ctx, o, k, c.cartaId)
    }
  },
})

registrar('akainu', {
  aoRevelar(ctx, c) {
    for (const o of sortearCartas(ctx, c, oponentesAqui(ctx.e, c), 1)) destruir(ctx, o)
  },
})

registrar('yamato', {
  aoRevelar(ctx, c) {
    const n = noLocal(ctx.e, c.local!, outro(c.dono)).length // inclusive as não reveladas
    if (n) somar(ctx, c, n, c.cartaId)
  },
})

registrar('chopper', {
  aoRevelar(ctx, c) {
    embaralharNoDeck(ctx, novaCarta(ctx.e, 'rumble-ball', c.dono, 'deck'))
  },
})

registrar('sunny', {
  aoRevelar(ctx, c) {
    // só as outras cartas do dono neste local (a Sunny fica); o +2 vale só para quem de fato se moveu
    for (const o of visiveis(ctx.e, c.local!, c.dono).filter((x) => x.uid !== c.uid)) {
      if (moverAleatorio(ctx, o, c.dono, c.cartaId)) somar(ctx, o, 2, c.cartaId)
    }
  },
})

registrar('ace', {
  aoRevelar(ctx, c) {
    const nova = comprar(ctx, c.dono)
    if (nova) nova.custoMod -= 2
  },
})

registrar('crocodile', {
  aoRevelar(ctx, c) {
    for (const lado of [c.dono, outro(c.dono)]) {
      while (podeEntrar(ctx.e, c.local!, lado)) if (!criar(ctx, 'areia', lado, c.local!)) break
    }
  },
})

registrar('big-mom', {
  aoRevelar(ctx, c) {
    const opcoes = locaisAtivos(ctx.e).filter((i) => i !== c.local)
    const alvo = ctx.localAleatorio(c.dono, opcoes, c.cartaId)
    if (alvo === null) return
    // Uma a uma, na ordem em que estão no local, com as habilidades ainda valendo: Brook, Blueno e as cartas
    // salvas pela Mansherry vão para outro local (nada entra no que está caindo).
    const l = ctx.e.locais[alvo]!
    l.caindo = true
    ctx.e.log.push({ t: 'localRemovido', local: alvo })
    for (const o of noLocal(ctx.e, alvo)) destruir(ctx, o, { forcar: true })
    delete l.caindo
    l.removido = true
  },
})

registrar('kuma', {
  aoRevelar(ctx, c) {
    // As mãos voltam ao deck; o oponente compra (mão − 1) e o dono do Kuma compra (mão + 1).
    const lados = [c.dono, outro(c.dono)] as const
    const tinha = lados.map((l) => ctx.e.jogadores[l].mao.length)
    for (const l of lados) {
      for (const uid of [...ctx.e.jogadores[l].mao]) embaralharNoDeck(ctx, inst(ctx.e, uid))
    }
    const compras = [tinha[0]! + 1, Math.max(0, tinha[1]! - 1)]
    lados.forEach((l, i) => {
      for (let k = 0; k < compras[i]!; k++) if (!comprar(ctx, l)) break
    })
  },
})

registrar('kizaru', {
  aoRevelar(ctx, c) {
    const topo = ctx.e.jogadores[outro(c.dono)].deck[0]
    if (!topo) return
    const o = inst(ctx.e, topo)
    descartar(ctx, o)
    const p = poderPermanente(o)
    if (p) somar(ctx, c, p, c.cartaId)
  },
})

registrar('arlong', {
  aoRevelar(ctx, c) {
    for (let i = 0; i < 2; i++) embaralharNoDeck(ctx, novaCarta(ctx.e, 'homem-peixe', outro(c.dono), 'deck'))
  },
})

registrar('kaido', {
  aoRevelar(ctx, c) {
    for (const i of locaisAtivos(ctx.e)) if (i !== c.local) criar(ctx, 'pirata-bestial', c.dono, i)
  },
})

registrar('roger', {
  aoRevelar(ctx, c) {
    embaralharNoDeck(ctx, novaCarta(ctx.e, 'one-piece', c.dono, 'deck'))
    ctx.e.turnoFinal = 7
  },
})

registrar('dragon', {
  aoRevelar(ctx, c) {
    for (const o of oponentesAqui(ctx.e, c)) moverAleatorio(ctx, o, c.dono, c.cartaId)
  },
})

registrar('aokiji', {
  aoRevelar(ctx, c) {
    for (const uid of ctx.e.jogadores[outro(c.dono)].mao) encarecer(inst(ctx.e, uid))
  },
})

registrar('doflamingo', {
  aoRevelar(ctx, c) {
    if (espacos(ctx.e, c.local!, c.dono) <= 0) return
    for (const o of sortearCartas(ctx, c, oponentesAqui(ctx.e, c), 1)) {
      o.dono = c.dono
      ctx.e.log.push({ t: 'moveu', uid: o.uid, de: c.local!, para: c.local! })
    }
  },
})

registrar('marco', {
  aoRevelar(ctx, c) {
    const j = ctx.e.jogadores[c.dono]
    const descartadas = j.descarte.map((u) => inst(ctx.e, u)).filter((o) => o.saida === 'descartada')
    for (const o of descartadas) {
      const livres = locaisAtivos(ctx.e).filter((i) => podeEntrar(ctx.e, i, c.dono))
      const local = ctx.localAleatorio(c.dono, livres, c.cartaId)
      if (local === null) break
      // Invocadas disparam o Ao Revelar.
      o.saida = null
      colocar(ctx, o, local, false)
      revelar(ctx, o, { jogada: false })
    }
  },
})

registrar('bon-clay', {
  aoRevelar(ctx, c) {
    const maoOp = ctx.e.jogadores[outro(c.dono)].mao.map((u) => inst(ctx.e, u))
    const [alvo] = sortearCartas(ctx, c, maoOp, 1)
    if (!alvo) return
    descartar(ctx, alvo)
    transformar(ctx, c, alvo.cartaId)
    // Conta como jogar a carta copiada naquele momento: o Ao Revelar dela dispara.
    const copia = registrada(alvo.cartaId)
    if (copia?.aoRevelar && cartaDeJogo(alvo.cartaId).categoria === 'ao_revelar' && ativa(ctx.e, c)) copia.aoRevelar(ctx, c)
  },
})

registrar('enel', {
  aoRevelar(ctx, c) {
    ctx.e.efeitos.push({ tipo: 'energia', jogador: c.dono, turno: ctx.e.turno + 1, valor: 2 })
  },
})

registrar('sabo', {
  aoRevelar(ctx, c) {
    const mao = ctx.e.jogadores[c.dono].mao
    if (!mao.length) return
    const escolhidas = ctx.escolher(c.dono, 'descartar', [...mao], 0, 2, c.cartaId).map((u) => inst(ctx.e, u))
    let total = 0
    for (const o of escolhidas) {
      total += poderPermanente(o)
      descartar(ctx, o)
    }
    if (total) somar(ctx, c, total, c.cartaId)
  },
})

registrar('buggy', {
  aoRevelar(ctx, c) {
    criar(ctx, 'mini-buggy', outro(c.dono), c.local!)
  },
})

registrar('oden', {
  aoRevelar(ctx, c) {
    for (const o of sortearCartas(ctx, c, minhasOutras(ctx.e, c), 2)) somar(ctx, o, 3, c.cartaId)
  },
})

registrar('sugar', {
  aoRevelar(ctx, c) {
    for (const o of outrasAqui(ctx.e, c)) if (poder(ctx.e, o.uid) <= 4) transformar(ctx, o, 'boneco')
  },
})

registrar('pudding', {
  aoRevelar(ctx, c) {
    for (const o of sortearCartas(ctx, c, oponentesAqui(ctx.e, c), 1)) definir(ctx, o, 0, c.cartaId)
  },
})

registrar('wapol', {
  aoRevelar(ctx, c) {
    let total = 0
    for (const o of outrasAqui(ctx.e, c)) {
      const p = poder(ctx.e, o.uid)
      if (p <= 3 && destruir(ctx, o)) total += p
    }
    if (total) somar(ctx, c, total, c.cartaId)
  },
})

registrar('jaguar-d-saul', {
  aoRevelar(ctx, c) {
    for (const o of visiveis(ctx.e, c.local!, c.dono)) if (o.uid !== c.uid) somar(ctx, o, 2, c.cartaId)
  },
})

registrar('shirahoshi', {
  aoRevelar(ctx, c) {
    criar(ctx, 'rei-dos-mares', c.dono, c.local!)
  },
})

registrar('rebeca', {
  aoRevelar(ctx, c) {
    const meu = poder(ctx.e, c.uid)
    for (const o of outrasAqui(ctx.e, c)) if (poder(ctx.e, o.uid) < meu) destruir(ctx, o)
  },
})

registrar('hina', {
  aoRevelar(ctx, c) {
    ctx.e.efeitos.push({ tipo: 'hina', jogador: outro(c.dono), local: c.local! })
  },
})

registrar('shu', {
  aoRevelar(ctx, c) {
    for (const o of sortearCartas(ctx, c, oponentesAqui(ctx.e, c), 2)) somar(ctx, o, -2, c.cartaId)
  },
})

registrar('sentomaru', {
  aoRevelar(ctx, c) {
    criar(ctx, 'pacifista', c.dono, c.local!)
  },
})

registrar('sengoku', {
  aoRevelar(ctx, c) {
    ctx.e.efeitos.push({ tipo: 'bloqueio', jogador: outro(c.dono), local: c.local!, turno: ctx.e.turno + 1 })
  },
})

registrar('katakuri', {
  aoRevelar(ctx, c) {
    const p = poder(ctx.e, c.uid)
    if (p > 0) somar(ctx, c, p, c.cartaId)
  },
})

registrar('moria', {
  aoRevelar(ctx, c) {
    let total = 0
    for (const o of oponentesAqui(ctx.e, c)) if (somar(ctx, o, -2, c.cartaId)) total += 2
    if (total) somar(ctx, c, total, c.cartaId)
  },
})

registrar('rumble-ball', {
  aoRevelar(ctx, c) {
    const chopper = visiveis(ctx.e, undefined, c.dono).find((o) => o.cartaId === 'chopper')
    if (!chopper) return
    transformar(ctx, chopper, 'monster-point')
    c.zona = 'removida'
    c.local = null
  },
})

// ---------- Constantes ----------

registrar('luffy', {
  poderProprio(e, c) {
    return oponentesAqui(e, c).some((o) => poder(e, o.uid, true) >= 4) ? 5 : 0
  },
})

registrar('robin', {}) // nada entra no local: nucleo.bloqueadoPelaRobin

registrar('jinbe', {
  poderDe(e, f, alvo) {
    return alvo.dono === f.dono && alvo.local === localADireita(e, f.local!) ? 2 : 0
  },
})

registrar('bartolomeo', {}) // efeitos.indestrutivel

registrar('caesar', {
  poderDe(_e, f, alvo) {
    return alvo.local === f.local && alvo.uid !== f.uid ? -1 : 0
  },
})

registrar('shanks', {
  poderDe(_e, f, alvo) {
    return alvo.dono !== f.dono ? -1 : 0
  },
})

registrar('teach', {}) // nucleo.ativa

registrar('kid', {
  bonusLocal(e, f) {
    const d = localADireita(e, f.local!)
    return d === null ? [] : [{ lado: f.dono, local: d, valor: 3 }]
  },
})

registrar('law', {}) // resolucao.revelar

registrar('newgate', {
  poderProprio(e, c) {
    return noLocal(e, c.local!, outro(c.dono)).length >= 4 ? -4 : 0
  },
})

registrar('ryokugyu', {
  poderProprio(e, c) {
    return locaisAtivos(e).some((i) => noLocal(e, i, c.dono).length === 0) ? 5 : 0
  },
})

registrar('mihawk', {
  poderProprio(e, c) {
    return noLocal(e, c.local!, c.dono).length === 1 ? 4 : 0
  },
})

registrar('rayleigh', {}) // nucleo.protegidoDeReducao

registrar('foxy', {
  poderDe(_e, f, alvo) {
    return alvo.dono === f.dono && !temHabilidade(alvo) ? 2 : 0
  },
})

registrar('crocus', {
  poderDe(_e, f, alvo) {
    return alvo.dono === f.dono ? 1 : 0
  },
})

registrar('baby-5', {
  fimDoTurno(ctx, c) {
    for (const o of sortearCartas(ctx, c, outrasAqui(ctx.e, c), 1)) destruir(ctx, o)
  },
})

registrar('jozu', {}) // efeitos.indestrutivel e nucleo.protegidoDeReducao
registrar('vivi', {}) // nucleo.custo e resolucao.motivoInvalido (Alabasta)
registrar('vegapunk', {}) // resolucao.criarCtx

// ---------- Condicionais ----------

registrar('brook', {
  aoSerDestruida(ctx, c, _local, poderAntes) {
    const livres = locaisAtivos(ctx.e).filter((i) => podeEntrar(ctx.e, i, c.dono))
    const local = ctx.localAleatorio(c.dono, livres, c.cartaId)
    if (local === null) return
    // Com a Mansherry do dono em campo: +2 primeiro, depois dobra (o Blueno não dispara a Mansherry).
    const mansherry = visiveis(ctx.e, undefined, c.dono).some((m) => m.cartaId === 'mansherry' && ativa(ctx.e, m))
    voltarAoCampo(ctx, c, local)
    definir(ctx, c, (poderAntes + (mansherry ? 2 : 0)) * 2, c.cartaId)
  },
})

registrar('smoker', {}) // resolucao.revelar
registrar('garp', {}) // resolucao.revelar
registrar('koby', {}) // resolucao.motivoInvalido (mover no planejamento)

registrar('shiryu', {
  fimDoTurno(ctx, c) {
    if (!opJogouAqui(ctx.e, c)) somar(ctx, c, 2, c.cartaId)
  },
})

registrar('blueno', {}) // efeitos.destruir

registrar('cracker', {
  fimDoTurno(ctx, c) {
    criar(ctx, 'soldado-biscoito', c.dono, c.local!)
  },
})

registrar('carrot', {}) // efeitos.mover
registrar('mansherry', {}) // efeitos.destruir

registrar('ivankov', {
  aoSerDestruida(ctx, c) {
    for (const o of visiveis(ctx.e, undefined, c.dono)) somar(ctx, o, 2, c.cartaId)
  },
})

registrar('cavendish', {
  poderProprio(e, c) {
    return e.turno >= 5 && (c.turnoJogada ?? 0) <= 5 ? 4 : 0
  },
})

registrar('magellan', {
  fimDoTurno(ctx, c) {
    for (const o of outrasAqui(ctx.e, c)) somar(ctx, o, -1, c.cartaId)
    for (const o of outrasAqui(ctx.e, c)) if (poder(ctx.e, o.uid) <= 0) destruir(ctx, o)
  },
})

registrar('one-piece', {
  bonusLocal(e, f) {
    const roger = visiveis(e, f.local!, f.dono).some((r) => r.cartaId === 'roger')
    if (!roger) return []
    return locaisAtivos(e).filter((i) => i !== f.local).map((local) => ({ lado: f.dono, local, valor: 10 }))
  },
})

