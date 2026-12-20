// Locais com efeitos em momentos do turno. Os passivos (Baratie, Punk Hazard, Skypiea, Coliseu,
// Alabasta, Calm Belt, Amazon Lily, Thriller Bark, Arlong Park, Loguetown, Laugh Tale) ficam no
// núcleo e na revelação; aqui só são registrados para o validador.
import { colocar, criar, descartar, destruir, log, somar, transformar } from '../efeitos'
import { inst, inteiro, locaisAtivos, noLocal, podeEntrar, sortear, visiveis } from '../nucleo'
import { revelar } from '../resolucao'
import type { Lado } from '../tipos'
import { registrarLocal } from './registro'

const LADOS: Lado[] = [0, 1]
/** Turno em que o local foi revelado (local i aparece no turno i + 1). */
const turnoDoLocal = (local: number) => local + 1

registrarLocal('wano', {
  aoAparecer(ctx) {
    for (const jogador of LADOS) ctx.e.efeitos.push({ tipo: 'energia', jogador, turno: ctx.e.turno, valor: 3 })
  },
})

registrarLocal('ilha-dos-homens-peixe', {
  aoAparecer(ctx, local) {
    for (const lado of LADOS) for (let i = 0; i < 2; i++) criar(ctx, 'homem-peixe', lado, local)
  },
})

registrarLocal('little-garden', {
  aoAparecer(ctx, local) {
    for (const lado of LADOS) {
      const g = criar(ctx, 'gigante', lado, local)
      if (g) g.arte = inteiro(ctx.e, 2)
    }
  },
})

registrarLocal('enies-lobby', {
  fimDoTurno(ctx, local) {
    if (ctx.e.turno !== turnoDoLocal(local)) return
    for (const lado of LADOS) {
      const [uid] = sortear(ctx.e, ctx.e.jogadores[lado].mao, 1)
      if (uid) descartar(ctx, inst(ctx.e, uid))
    }
  },
})

registrarLocal('marineford', {
  fimDoTurno(ctx, local) {
    if (ctx.e.turno !== 3) return
    for (const lado of LADOS) {
      if (!podeEntrar(ctx.e, local, lado)) continue
      const [uid] = sortear(ctx.e, ctx.e.jogadores[lado].deck, 1)
      if (!uid) continue
      const c = inst(ctx.e, uid)
      colocar(ctx, c, local, false)
      revelar(ctx, c, { jogada: false })
    }
  },
})

registrarLocal('impel-down', {
  fimDoTurno(ctx, local) {
    for (const c of visiveis(ctx.e, local)) somar(ctx, c, -1, 'impel-down')
  },
})

registrarLocal('onigashima', {
  fimDoTurno(ctx, local) {
    if (ctx.e.turno !== 4) return
    for (const c of noLocal(ctx.e, local)) destruir(ctx, c)
    ctx.e.locais[local]!.cartaId = 'ruinas'
  },
})

registrarLocal('dressrosa', {
  fimDoTurno(ctx, local) {
    if (ctx.e.turno !== 5) return
    for (const lado of LADOS) {
      const [uid] = sortear(ctx.e, visiveis(ctx.e, local, lado).map((c) => c.uid), 1)
      if (uid) transformar(ctx, inst(ctx.e, uid), 'boneco')
    }
  },
})

registrarLocal('zou', {
  inicioDoTurno(ctx, local) {
    const outros = locaisAtivos(ctx.e).filter((i) => i !== local)
    const [alvo] = sortear(ctx.e, outros, 1)
    if (alvo === undefined) return
    const a = ctx.e.locais[local]!
    const b = ctx.e.locais[alvo]!
    // Trocam de posição na mesa e de cartas: as cartas ficam onde estavam.
    ;[a.posicao, b.posicao] = [b.posicao, a.posicao]
    for (const c of Object.values(ctx.e.cartas)) {
      if (c.zona !== 'campo') continue
      if (c.local === local) c.local = alvo
      else if (c.local === alvo) c.local = local
    }
    log(ctx, { t: 'trocouLocais', a: local, b: alvo })
  },
})

for (const id of [
  'thriller-bark', 'arlong-park', 'skypiea', 'baratie', 'loguetown', 'laugh-tale', 'calm-belt',
  'punk-hazard', 'alabasta', 'coliseu', 'amazon-lily', 'ruinas',
]) registrarLocal(id, {})

