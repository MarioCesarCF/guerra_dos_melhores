// Músicas de fundo em notação de texto; quem toca é o `som.ts`. Não há arquivo de áudio.
// Só composições próprias e melodias em domínio público: o site é público, nada do anime entra aqui.
//
// Melodia: `A4:2` = nota, oitava e duração em colcheias (sem `:n`, 1); `r` é pausa; `|` separa compassos.
// Acordes: um por compasso, `Dm` menor e `D` maior.

export type Ritmo = 'marcha' | 'giga' | 'valsa'
export type Musica = {
  nome: string
  origem: 'original' | 'domínio público'
  ritmo: Ritmo
  /** semínimas por minuto */
  bpm: number
  melodia: string
  acordes: string
}

/** Colcheias por compasso e onde entram o baixo e os acordes. */
export const RITMOS: Record<Ritmo, { colcheias: number; baixo: number[]; acorde: number[] }> = {
  marcha: { colcheias: 8, baixo: [0, 4], acorde: [2, 6] },
  giga: { colcheias: 6, baixo: [0, 3], acorde: [2, 5] },
  valsa: { colcheias: 6, baixo: [0], acorde: [2, 4] },
}

export const MUSICAS: Musica[] = [
  {
    nome: 'Vento de Popa', origem: 'original', ritmo: 'giga', bpm: 150,
    melodia: `D4 F4 A4 D5:2 A4 | Bb4 A4 G4 A4:3 | G4 Bb4 G4 F4 A4 F4 | E4 F4 G4 A4:3
      | D4 F4 A4 D5:2 E5 | F5 E5 D5 C5:2 A4 | Bb4 G4 E4 A4 E4 C#4 | D4:6
      | F5:2 F5 E5 D5 C5 | D5 C5 Bb4 A4:3 | Bb4:2 D5 C5 A4 F4 | G4 A4 Bb4 A4:3
      | F5:2 F5 E5 D5 C5 | D5 E5 F5 G5:2 E5 | F5 D5 Bb4 A4 G4 E4 | D4:6`,
    acordes: 'Dm Gm Gm A Dm F A Dm F Gm Bb A F Gm A Dm',
  },
  {
    nome: 'Rumo ao Horizonte', origem: 'original', ritmo: 'marcha', bpm: 126,
    melodia: `C4:2 E4:2 G4:3 E4 | A4:2 G4:2 E4:4 | F4:2 A4:2 C5:3 A4 | G4:6 E4:2
      | D4:2 F4:2 A4:3 F4 | E4:2 G4:2 C5:4 | B4:2 A4:2 G4:2 F#4:2 | G4:8
      | C5:3 B4 A4:2 C5:2 | B4:3 A4 G4:4 | A4:3 G4 F4:2 A4:2 | G4:3 F4 E4:4
      | F4:2 A4:2 D5:2 C5:2 | B4:2 G4:2 C5:2 E5:2 | D5:3 C5 B4:2 D5:2 | C5:8`,
    acordes: 'C C F C Dm C D G Am G F C Dm C G C',
  },
  {
    nome: 'Festa no Convés', origem: 'original', ritmo: 'giga', bpm: 162,
    melodia: `D5:2 B4 G4:2 B4 | D5 E5 D5 B4:3 | C5:2 E5 D5:2 B4 | A4 B4 C5 A4:3
      | D5:2 B4 G4:2 B4 | D5 E5 F#5 G5:3 | E5 D5 C5 B4 A4 F#4 | G4:6
      | E5:2 E5 G5 F#5 E5 | D5:2 B4 G4:3 | C5:2 C5 E5 D5 C5 | B4 C5 B4 A4:3
      | E5:2 E5 G5 F#5 E5 | D5 E5 D5 B4:2 G4 | A4 B4 C5 D5 F#4 A4 | G4:6`,
    acordes: 'G G C D G G D G Em G C D Em G D G',
  },
  {
    nome: 'Mar Calmo', origem: 'original', ritmo: 'valsa', bpm: 108,
    melodia: `A4:4 C5:2 | F5:4 E5:2 | D5:4 C5:2 | A4:6 | Bb4:4 D5:2 | C5:4 A4:2 | G4:2 A4:2 Bb4:2 | G4:6
      | A4:4 C5:2 | F5:4 G5:2 | A5:4 F5:2 | D5:6 | Bb4:2 D5:2 F5:2 | E5:2 C5:2 G4:2 | F4:6 | F4:6`,
    acordes: 'F F Bb F Bb F C C F F F Bb Bb C F F',
  },
  {
    nome: 'Nevoeiro', origem: 'original', ritmo: 'marcha', bpm: 88,
    melodia: `E4:3 G4 B4:4 | A4:2 G4:2 F#4:4 | G4:3 B4 E5:4 | D5:2 C5:2 B4:4
      | C5:3 B4 A4:4 | B4:3 A4 G4:4 | F#4:2 G4:2 A4:2 D#4:2 | E4:8
      | B4:3 C5 D5:4 | C5:2 B4:2 A4:4 | A4:3 B4 C5:4 | B4:2 A4:2 G4:4
      | E5:3 D5 C5:2 B4:2 | A4:2 C5:2 B4:4 | F#4:2 A4:2 G4:2 D#4:2 | E4:8`,
    acordes: 'Em D Em G Am G B Em G Am Am Em C Am B Em',
  },
  {
    nome: 'Duelo', origem: 'original', ritmo: 'marcha', bpm: 152,
    melodia: `A4 A4 C5 A4 E5:2 D5:2 | C5 B4 A4 B4 C5:2 A4:2 | G4 G4 B4 G4 D5:2 C5:2 | B4 A4 G4 A4 B4:4
      | A4 A4 C5 A4 E5:2 D5:2 | C5 D5 E5 F5 E5:2 C5:2 | D5 C5 B4 A4 G#4:2 B4:2 | A4:4 r:2 E5:2
      | F5:3 E5 D5:2 F5:2 | E5:3 D5 C5:4 | D5:3 C5 B4:2 D5:2 | C5:2 B4:2 A4:2 E5:2
      | F5 E5 D5 E5 F5:2 A5:2 | G5 F5 E5 D5 E5:4 | D5 C5 B4 C5 D5:2 G#4:2 | A4:8`,
    acordes: 'Am Am G G Am Am E Am Dm Am G Am Dm C E Am',
  },
  {
    nome: 'Volta ao Porto', origem: 'original', ritmo: 'valsa', bpm: 132,
    melodia: `D4:2 F#4:2 A4:2 | B4:4 A4:2 | F#4:2 A4:2 D5:2 | C#5:4 A4:2
      | B4:2 D5:2 B4:2 | A4:4 F#4:2 | E4:2 F#4:2 G4:2 | A4:6
      | D5:4 C#5:2 | B4:4 F#4:2 | G4:2 B4:2 D5:2 | A4:6
      | G4:4 B4:2 | A4:2 F#4:2 D4:2 | E4:2 G4:2 C#4:2 | D4:6`,
    acordes: 'D G D A G D Em A D Bm G D G D A D',
  },
  {
    nome: 'Drunken Sailor (canto de marinheiros)', origem: 'domínio público', ritmo: 'marcha', bpm: 176,
    melodia: `A4:2 A4 A4 A4:2 A4 A4 | A4:2 D4:2 F4:2 A4:2 | G4:2 G4 G4 G4:2 G4 G4 | G4:2 C4:2 E4:2 G4:2
      | A4:2 A4 A4 A4:2 A4 A4 | A4:2 B4:2 C5:2 D5:2 | C5:2 A4:2 G4:2 E4:2 | D4:4 D4:4
      | A4:4 A4:3 A4 | A4:2 D4:2 F4:2 A4:2 | G4:4 G4:3 G4 | G4:2 C4:2 E4:2 G4:2
      | A4:4 A4:3 A4 | A4:2 B4:2 C5:2 D5:2 | C5:2 A4:2 G4:2 E4:2 | D4:4 D4:4`,
    acordes: 'Dm Dm C C Dm Dm C Dm Dm Dm C C Dm Dm C Dm',
  },
  {
    nome: 'Greensleeves (tradicional inglesa)', origem: 'domínio público', ritmo: 'giga', bpm: 96,
    melodia: `C5:2 D5 E5:1.5 F5:0.5 E5 | D5:2 B4 G4:1.5 A4:0.5 B4 | C5:2 A4 A4:1.5 G#4:0.5 A4 | B4:2 G#4 E4:2 A4
      | C5:2 D5 E5:1.5 F5:0.5 E5 | D5:2 B4 G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 G#4:1.5 F#4:0.5 G#4 | A4:6
      | G5:3 G5:1.5 F5:0.5 E5 | D5:2 B4 G4:1.5 A4:0.5 B4 | C5:2 A4 A4:1.5 G#4:0.5 A4 | B4:2 G#4 E4:3
      | G5:3 G5:1.5 F5:0.5 E5 | D5:2 B4 G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 G#4:1.5 F#4:0.5 G#4 | A4:6`,
    acordes: 'Am G Am E Am G E Am C G Am E C G E Am',
  },
  {
    nome: 'The Irish Washerwoman (tradicional irlandesa)', origem: 'domínio público', ritmo: 'giga', bpm: 160,
    melodia: `B4 G4 G4 D4 G4 G4 | B4 G4 B4 D5 C5 B4 | C5 A4 A4 E4 A4 A4 | C5 A4 C5 E5 D5 C5
      | B4 G4 G4 D4 G4 G4 | B4 G4 B4 D5 C5 B4 | C5 B4 C5 A4 D5 C5 | B4 G4 G4 G4:3
      | G5 D5 D5 B4 D5 D5 | G5 D5 G5 B5 A5 G5 | F#5 D5 D5 A4 D5 D5 | F#5 D5 F#5 A5 G5 F#5
      | E5 G5 G5 D5 G5 G5 | C5 G5 G5 B4 G5 G5 | C5 B4 C5 A4 D5 C5 | B4 G4 G4 G4:3`,
    acordes: 'G G Am Am G G D G G G D D C C D G',
  },
  {
    nome: 'Na Gruta do Rei da Montanha (Grieg)', origem: 'domínio público', ritmo: 'marcha', bpm: 132,
    melodia: `B3 C#4 D4 E4 F#4 D4 F#4:2 | F4 C#4 F4:2 E4 C4 E4:2 | B3 C#4 D4 E4 F#4 D4 F#4 B4 | A4 F#4 D4 F#4 A4:4
      | B3 C#4 D4 E4 F#4 D4 F#4:2 | F4 C#4 F4:2 E4 C4 E4:2 | B3 C#4 D4 E4 F#4 D4 F#4 B4 | A4 F#4 D4 F#4 A4:4
      | F#4 G#4 A#4 B4 C#5 A#4 C#5:2 | D5 A#4 D5:2 C#5 A#4 C#5:2 | F#4 G#4 A#4 B4 C#5 A#4 C#5:2 | D5 A#4 D5:2 C#5:4
      | B4 C#5 D5 E5 F#5 D5 F#5:2 | F5 C#5 F5:2 E5 C5 E5:2 | B4 C#5 D5 E5 F#5 D5 F#5 B5 | A5 F#5 D5 F#5 B4:4`,
    acordes: 'Bm Bm Bm D Bm Bm Bm D F# F# F# F# Bm Bm Bm Bm',
  },
  {
    nome: 'Cancã (Offenbach)', origem: 'domínio público', ritmo: 'marcha', bpm: 160,
    melodia: `C5:4 D5 F5 E5 D5 | G5:2 G5:2 G5 A5 E5 F5 | D5:2 D5:2 D5 F5 E5 D5 | C5 C6 B5 A5 G5 F5 E5 D5
      | C5:4 D5 F5 E5 D5 | G5:2 G5:2 G5 A5 E5 F5 | D5:2 D5:2 D5 F5 E5 D5 | C5:2 G5:2 D5 E5 C5:2`,
    acordes: 'C C G C C C G C',
  },
  {
    nome: 'Auld Lang Syne (tradicional escocesa)', origem: 'domínio público', ritmo: 'marcha', bpm: 100,
    melodia: `C4:3 C4 C4:2 E4:2 | D4:3 C4 D4:2 E4:2 | C4:3 C4 E4:2 G4:2 | A4:6 A4:2
      | G4:3 E4 E4:2 C4:2 | D4:3 C4 D4:2 E4:2 | C4:3 A3 A3:2 G3:2 | C4:6 A4:2
      | G4:3 E4 E4:2 C4:2 | D4:3 C4 D4:2 A4:2 | G4:3 E4 E4:2 G4:2 | A4:6 C5:2
      | G4:3 E4 E4:2 C4:2 | D4:3 C4 D4:2 E4:2 | C4:3 A3 A3:2 G3:2 | C4:8`,
    acordes: 'C G C F C G F C C G C F C G F C',
  },
]

export type Voz = 'melodia' | 'baixo' | 'acorde'
/** `em` e `dur` em segundos a partir do começo da música. */
export type Nota = { em: number; dur: number; freq: number; voz: Voz }

const SEMITONS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** Nota MIDI de `C#4`, `Bb3` etc. */
export function midi(nota: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(nota)
  if (!m) throw new Error(`nota inválida: ${nota}`)
  return SEMITONS[m[1]!]! + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12
}
const freq = (n: number) => 440 * 2 ** ((n - 69) / 12)

/** Compassos da melodia, com o MIDI (ou null na pausa) e a duração em colcheias. */
export function compassos(melodia: string): { nota: number | null; dur: number }[][] {
  return melodia.split('|').map((c) =>
    c.trim().split(/\s+/).map((t) => {
      const [nota, dur] = t.split(':')
      return { nota: nota === 'r' ? null : midi(nota!), dur: dur ? Number(dur) : 1 }
    }),
  )
}

/** A música inteira pronta para agendar, em ordem de tempo. */
export function partitura(m: Musica): { notas: Nota[]; duracao: number } {
  const colcheia = 30 / m.bpm
  const { colcheias, baixo, acorde } = RITMOS[m.ritmo]
  const acordes = m.acordes.split(' ')
  const notas: Nota[] = []
  const barras = compassos(m.melodia)
  barras.forEach((barra, b) => {
    const inicio = b * colcheias
    let em = inicio
    for (const { nota, dur } of barra) {
      if (nota !== null) notas.push({ em: em * colcheia, dur: dur * colcheia * 0.92, freq: freq(nota), voz: 'melodia' })
      em += dur
    }
    const nome = acordes[b]!
    const raiz = midi(`${nome.replace('m', '')}2`)
    const terca = nome.endsWith('m') ? 3 : 4
    baixo.forEach((p, k) => {
      notas.push({ em: (inicio + p) * colcheia, dur: 1.6 * colcheia, freq: freq(raiz + (k % 2 ? 7 : 0)), voz: 'baixo' })
    })
    for (const p of acorde) {
      for (const n of [12, 12 + terca, 19]) {
        notas.push({ em: (inicio + p) * colcheia, dur: 0.8 * colcheia, freq: freq(raiz + n), voz: 'acorde' })
      }
    }
  })
  return { notas: notas.sort((x, y) => x.em - y.em), duracao: barras.length * colcheias * colcheia }
}
