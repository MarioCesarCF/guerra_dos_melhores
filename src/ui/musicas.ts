// Músicas de fundo em notação de texto; quem toca é o `som.ts`. Não há arquivo de música.
// Só composições próprias e melodias em domínio público: o site é público, nada do anime entra aqui.
//
// Melodia: `A4:2` = nota, oitava e duração em colcheias (sem `:n`, 1); `r` é pausa; `|` separa compassos.
// Acordes: um por compasso, `Dm` menor e `D` maior; `-` deixa o compasso sem acompanhamento.
// Tambores: um desenho de dois compassos que se repete, um sinal por meia colcheia:
// `T` tambor grave, `t` tambor agudo, `s` caixa, `x` chocalho, `.` nada. `|` separa linhas que tocam juntas.

export type Ritmo = 'marcha' | 'giga' | 'valsa'
export type Musica = {
  nome: string
  origem: 'original' | 'domínio público'
  ritmo: Ritmo
  /** semínimas por minuto */
  bpm: number
  melodia: string
  acordes: string
  tambores: string
  /** de 0 a 1; sem isto, só de vez em quando */
  chanceTambores?: number
}

/** Colcheias por compasso e onde entram o baixo e os acordes. */
export const RITMOS: Record<Ritmo, { colcheias: number; baixo: number[]; acorde: number[] }> = {
  marcha: { colcheias: 8, baixo: [0, 4], acorde: [2, 6] },
  giga: { colcheias: 6, baixo: [0, 3], acorde: [2, 5] },
  valsa: { colcheias: 6, baixo: [0], acorde: [2, 4] },
}

/** Usada com e sem a abertura de tambores. */
const SOL = {
  melodia: `D4:2 F#4 A4:3 | B4:2 A4 F#4:3 | A4:2 B4 D5:3 | B4:2 D5 A4:3
    | E5:2 D5 B4:3 | D5:2 B4 A4:3 | F#4:2 A4 B4:2 A4 | D4:3 r:3
    | D5 r D5 F#5:3 | E5 r D5 B4:3 | D5 r D5 F#5:2 A5 | F#5:6
    | B5 r A5 F#5:3 | A5 r F#5 E5:2 D5 | B4:2 D5 E5:2 F#5 | D5:3 r:3
    | A5:3 F#5:3 | E5:2 F#5 D5:3 | B4 D5 E5 F#5 E5 D5 | A4:6
    | A5:3 B5:2 A5 | F#5:2 E5 D5:3 | E5 F#5 E5 D5 B4 A4 | D5:3 r:3`,
  acordes: 'D Bm D G Em D A D D G D D G D A D D D G A D D A D',
}

export const MUSICAS: Musica[] = [
  {
    nome: 'Brinde na Taverna', origem: 'original', ritmo: 'valsa', bpm: 150,
    melodia: `G4:2 G4:2 D4:2 | B4:4 G4:2 | C5:2 B4:2 A4:2 | D5:6
      | E5:2 D5:2 B4:2 | G4:4 B4:2 | A4:2 F#4:2 E4:2 | D4:6
      | G4:2 G4:2 D4:2 | B4:4 D5:2 | E5:2 G5:2 E5:2 | D5:4 B4:2
      | C5:2 E5:2 C5:2 | B4:4 G4:2 | A4:2 B4:2 F#4:2 | G4:6`,
    acordes: 'G G Am D C G D D G G C G C G D G',
    tambores: 'T...x...x...T...s...x.x.',
  },
  {
    nome: 'Içar Velas', origem: 'original', ritmo: 'marcha', bpm: 144,
    melodia: `D4:2 A4:3 B4 A4:2 | F#4 G4 A4:2 D5:4 | E5:3 D5 B4:2 G4:2 | A4:6 A4 A4
      | B4:2 D5:2 G5:3 F#5 | E5:2 C#5:2 A4:4 | G4 A4 B4 C#5 D5:2 E5:2 | A4:8
      | F#5:3 E5 D5:2 A4:2 | B4 C#5 D5:2 B4:4 | G5:3 F#5 E5:2 B4:2 | C#5 D5 E5:2 A4:4
      | F#5:2 A5:2 G5 F#5 E5 D5 | B4:2 G4:2 E5:4 | C#5:2 E5:2 A4:2 C#5:2 | D5:8`,
    acordes: 'D D G D G A G A D G Em A D G A D',
    tambores: 'T...s...T.T.s...T...s...T.T.s.tt',
  },
  {
    nome: 'Coragem!', origem: 'original', ritmo: 'marcha', bpm: 160,
    melodia: `E4 E4 G4:2 A4:2 B4:2 | D5:3 B4 A4:4 | C5 C5 B4 A4 G4:2 E4:2 | F#4:4 r:2 B4:2
      | E5:3 D5 E5:2 G5:2 | F#5:2 D5:2 A4:4 | C5:2 E5:2 D5 C5 B4 A4 | B4:6 B4:2
      | G5:3 F#5 E5:2 B4:2 | D5:3 E5 D5:2 A4:2 | C5:3 D5 E5:2 G5:2 | F#5:4 D#5:4
      | G5 F#5 E5:2 B4:2 G4:2 | A4 B4 D5:2 F#5:2 A5:2 | G5:2 E5:2 F#5:2 D#5:2 | E5:8`,
    acordes: 'Em D C B Em D Am B Em D C B Em D B Em',
    tambores: 'T.xxs.x.T.T.s.x.T.xxs.x.T.T.s.ss',
  },
  {
    nome: 'Dança dos Esqueletos', origem: 'original', ritmo: 'giga', bpm: 168,
    melodia: `E4 B4 E4 C5:2 B4 | A4 G4 F#4 G4:3 | E4 B4 E4 D5:2 B4 | C5 A4 F#4 D#4:3
      | E5 r E5 D5 B4 G4 | C5 r C5 B4 A4 F#4 | G4 B4 A4 F#4 D#4 F#4 | E4:4 r:2
      | G4 B4 D5 G5:2 D5 | E5 D5 B4 C5:3 | A4 C5 E5 F#5:2 E5 | D#5 B4 A4 B4:3
      | E5 r E5 D5 B4 G4 | C5 r C5 B4 A4 F#4 | G4 F#4 E4 D#4 F#4 B4 | E4:4 r:2`,
    acordes: 'Em Em Em B Em Am B Em G C Am B Em Am B Em',
    tambores: 'T.x.t.s.x.t.T.x.t.s.t.tt',
  },
  {
    nome: 'Aventura do Bando', origem: 'original', ritmo: 'marcha', bpm: 138,
    melodia: `G4:3 A4 B4:2 D5:2 | C5:2 E5:2 D5:4 | B4 A4 G4:2 E4:2 A4:2 | D4:6 D4:2
      | E4 G4 B4:2 A4 G4 B4:2 | C5 E5 G5:2 F#5 E5 D5:2 | E5:3 C5 A4:2 F#4:2 | G4:6 r:2
      | E4:4 B4:4 | A4:3 G4 F#4:4 | G4:4 E5:4 | D5:3 C5 B4:4
      | C5 D5 E5:2 C5 D5 E5:2 | D5 E5 F#5:2 D5 E5 F#5:2 | G5:3 D5 B4:2 A4:2 | F#4:4 A4:4
      | G4:3 B4 E5:2 D5:2 | C5:2 G5:2 E5:4 | D5 B4 G4:2 A4:2 F#4:2 | G4:8`,
    acordes: 'G C Em D Em C D G Em D C G C D G D G C D G',
    tambores: 'T.x.s.x.T.T.s.x.T.x.s.xT..T.s.x.',
  },
  {
    nome: 'Vento de Popa', origem: 'original', ritmo: 'giga', bpm: 150,
    melodia: `D4 F4 A4 D5:2 A4 | Bb4 A4 G4 A4:3 | G4 Bb4 G4 F4 A4 F4 | E4 F4 G4 A4:3
      | D4 F4 A4 D5:2 E5 | F5 E5 D5 C5:2 A4 | Bb4 G4 E4 A4 E4 C#4 | D4:6
      | F5:2 F5 E5 D5 C5 | D5 C5 Bb4 A4:3 | Bb4:2 D5 C5 A4 F4 | G4 A4 Bb4 A4:3
      | F5:2 F5 E5 D5 C5 | D5 E5 F5 G5:2 E5 | F5 D5 Bb4 A4 G4 E4 | D4:6`,
    acordes: 'Dm Gm Gm A Dm F A Dm F Gm Bb A F Gm A Dm',
    tambores: 'T...x.s...x.T...x.s.x.x.',
  },
  {
    nome: 'Festa no Convés', origem: 'original', ritmo: 'giga', bpm: 162,
    melodia: `D5:2 B4 G4:2 B4 | D5 E5 D5 B4:3 | C5:2 E5 D5:2 B4 | A4 B4 C5 A4:3
      | D5:2 B4 G4:2 B4 | D5 E5 F#5 G5:3 | E5 D5 C5 B4 A4 F#4 | G4:6
      | E5:2 E5 G5 F#5 E5 | D5:2 B4 G4:3 | C5:2 C5 E5 D5 C5 | B4 C5 B4 A4:3
      | E5:2 E5 G5 F#5 E5 | D5 E5 D5 B4:2 G4 | A4 B4 C5 D5 F#4 A4 | G4:6`,
    acordes: 'G G C D G G D G Em G C D Em G D G',
    tambores: 'T.x.x.s.x.x.T.x.x.s.t.t.',
  },
  {
    nome: 'Duelo', origem: 'original', ritmo: 'marcha', bpm: 152,
    melodia: `A4 A4 C5 A4 E5:2 D5:2 | C5 B4 A4 B4 C5:2 A4:2 | G4 G4 B4 G4 D5:2 C5:2 | B4 A4 G4 A4 B4:4
      | A4 A4 C5 A4 E5:2 D5:2 | C5 D5 E5 F5 E5:2 C5:2 | D5 C5 B4 A4 G#4:2 B4:2 | A4:4 r:2 E5:2
      | F5:3 E5 D5:2 F5:2 | E5:3 D5 C5:4 | D5:3 C5 B4:2 D5:2 | C5:2 B4:2 A4:2 E5:2
      | F5 E5 D5 E5 F5:2 A5:2 | G5 F5 E5 D5 E5:4 | D5 C5 B4 C5 D5:2 G#4:2 | A4:8`,
    acordes: 'Am Am G G Am Am E Am Dm Am G Am Dm C E Am',
    tambores: 'T..T..s.T...s...T..T..s.T.T.s.ss',
  },
  {
    nome: 'Drunken Sailor (canto de marinheiros)', origem: 'domínio público', ritmo: 'marcha', bpm: 176,
    melodia: `A4:2 A4 A4 A4:2 A4 A4 | A4:2 D4:2 F4:2 A4:2 | G4:2 G4 G4 G4:2 G4 G4 | G4:2 C4:2 E4:2 G4:2
      | A4:2 A4 A4 A4:2 A4 A4 | A4:2 B4:2 C5:2 D5:2 | C5:2 A4:2 G4:2 E4:2 | D4:4 D4:4
      | A4:4 A4:3 A4 | A4:2 D4:2 F4:2 A4:2 | G4:4 G4:3 G4 | G4:2 C4:2 E4:2 G4:2
      | A4:4 A4:3 A4 | A4:2 B4:2 C5:2 D5:2 | C5:2 A4:2 G4:2 E4:2 | D4:4 D4:4`,
    acordes: 'Dm Dm C C Dm Dm C Dm Dm Dm C C Dm Dm C Dm',
    tambores: 'T...s...T...s...T...s...T.T.s.s.',
  },
  {
    nome: 'The Irish Washerwoman (tradicional irlandesa)', origem: 'domínio público', ritmo: 'giga', bpm: 160,
    melodia: `B4 G4 G4 D4 G4 G4 | B4 G4 B4 D5 C5 B4 | C5 A4 A4 E4 A4 A4 | C5 A4 C5 E5 D5 C5
      | B4 G4 G4 D4 G4 G4 | B4 G4 B4 D5 C5 B4 | C5 B4 C5 A4 D5 C5 | B4 G4 G4 G4:3
      | G5 D5 D5 B4 D5 D5 | G5 D5 G5 B5 A5 G5 | F#5 D5 D5 A4 D5 D5 | F#5 D5 F#5 A5 G5 F#5
      | E5 G5 G5 D5 G5 G5 | C5 G5 G5 B4 G5 G5 | C5 B4 C5 A4 D5 C5 | B4 G4 G4 G4:3`,
    acordes: 'G G Am Am G G D G G G D D C C D G',
    tambores: 'T.x.x.t.x.x.T.x.x.t.x.t.',
  },
  {
    nome: 'Tambores do Amanhecer', origem: 'original', ritmo: 'marcha', bpm: 152,
    melodia: `r:8 | r:8 | G4 r A4 C5:2 A4 G4:2 | E4 G4 r A4:5
      | C5 r D5 E5:2 D5 C5:2 | D5 C5 r A4:5 | G4 r A4 C5:2 D5 E5:2 | G5:3 E5 D5:2 C5:2
      | A4 C5 r D5:2 C5 A4:2 | C5:4 r:4 | E5:2 E5 G5:3 E5:2 | D5:2 D5 E5:3 C5:2
      | A4:2 C5 D5:3 E5:2 | G5:6 r:2 | A5:2 G5 E5:3 G5:2 | E5:2 D5 C5:3 A4:2
      | G4 A4 C5 D5 E5 G5 D5:2 | C5:4 r:4`,
    acordes: '- - C Am F G C G F C C G F G Am F G C',
    tambores: 'T.t.tT.tT.tTt.t.T.ttT.t.TtT.tttt', chanceTambores: 1,
  },
  {
    nome: 'Punhos Cerrados', origem: 'original', ritmo: 'marcha', bpm: 160,
    melodia: `G4 G4 r G4 r G4 Bb4:2 | G4 G4 r G4 r F4 D4:2 | G4 G4 r G4 r Bb4 C5:2 | D5 C5 Bb4 A4 G4:4
      | G4 G4 r G4 r G4 Bb4:2 | C5 C5 r C5 r D5 Eb5:2 | D5 Eb5 D5 C5 Bb4 A4 F#4 A4 | G4:4 D5:4
      | G5:3 F5 D5:2 Bb4:2 | Eb5:3 D5 C5:2 G4:2 | F5:3 Eb5 D5:2 Bb4:2 | A4 Bb4 C5 D5 F#5:4
      | G5 D5 G5 A5 Bb5:2 A5 G5 | Eb5 C5 Eb5 G5 F5:2 Eb5 C5 | D5 r D5 r F#4 A4 D5 F#5 | G5:2 G4:2 G4:4`,
    acordes: 'Gm Gm Gm Gm Gm Cm D Gm Gm Eb Bb D Gm Cm D Gm',
    tambores: 'T.T...T.s...T.t.T.T...T.s.t.tttt', chanceTambores: 0.7,
  },
  {
    nome: 'Navio em Chamas', origem: 'original', ritmo: 'marcha', bpm: 168,
    melodia: `D4 D4 r D4 F4:2 E4 D4 | D4 D4 r D4 A4:2 G4 F4 | Bb4 A4 G4 F4 G4:2 D4:2 | E4 F4 E4 C#4 A3:4
      | D4 D4 r D4 F4:2 G4 A4 | D5:3 C5 Bb4:2 A4:2 | G4 Bb4 D5 Bb4 A4 C#5 E5 C#5 | D5:4 r:2 A4:2
      | F5:3 E5 D5:2 A4:2 | E5:3 D5 C5:2 G4:2 | D5:3 C5 Bb4:2 F4:2 | A4:2 C#5:2 E5:4
      | F5 E5 D5 F5 E5 D5 C5 E5 | D5 C5 Bb4 D5 C5 Bb4 A4 G4 | F4 A4 D5 F5 E5 C#5 A4 C#5 | D5:2 D4:2 D4:4`,
    acordes: 'Dm Dm Gm A Dm Bb A Dm Dm C Bb A Dm Gm A Dm',
    tambores: 'T.x.s.x.T.T.s.x.T.x.s.xTT.T.s.ss', chanceTambores: 0.7,
  },
  {
    nome: 'Perseguição nos Telhados', origem: 'original', ritmo: 'marcha', bpm: 184,
    melodia: `A4 B4 C5 A4 E5 A4 C5 A4 | A4 B4 C5 E5 D5 C5 B4 A4 | F4 A4 C5 F5 E5 C5 A4 F4 | E4 G#4 B4 D5 C5 B4 G#4 E4
      | A4 B4 C5 A4 E5 A4 C5 A4 | D5 E5 F5 D5 A5 F5 D5 F5 | E5 D5 C5 B4 C5 A4 B4 G#4 | A4:4 r:2 E5 E5
      | A5:2 E5 E5 G5:2 E5 E5 | F5:2 C5 C5 E5:2 C5 C5 | D5 E5 F5 E5 D5 C5 B4 D5 | E5:2 G#4:2 B4:2 E5:2
      | A5 G5 F5 E5 F5 E5 D5 C5 | D5 C5 B4 A4 G#4 A4 B4 D5 | C5 E5 A5 E5 B4 E5 G#5 E5 | A5:2 A4:2 A4:4`,
    acordes: 'Am Am F E Am Dm E Am Am F Dm E F E E Am',
    tambores: 'T.x.s.x.T.x.s.x.T.x.s.x.TTx.s.s.', chanceTambores: 0.7,
  },
  {
    nome: 'O Último de Pé', origem: 'original', ritmo: 'marcha', bpm: 146,
    melodia: `E4:3 B4 B4:2 A4 G4 | A4:3 G4 F#4:2 D4:2 | E4:3 G4 C5:2 B4 A4 | B4:6 B4 B4
      | E5:3 D5 B4:2 G4:2 | D5:3 C5 A4:2 F#4:2 | G4 A4 B4:2 C5:2 E5:2 | D#5:4 F#5:4
      | G5:3 G5 F#5:2 E5:2 | D5:3 E5 F#5:2 A5:2 | G5:3 E5 C5:2 E5:2 | B4:4 r B4 C5 D5
      | E5:2 G5:2 B5:3 A5 | G5:2 E5:2 C5:2 A4:2 | B4:2 D#5:2 F#5:2 A5:2 | E5:6 r:2`,
    acordes: 'Em D C B Em D C B Em D C G Em Am B Em',
    tambores: 'T.....t.s...t...T...T.t.s.t.t.t.', chanceTambores: 0.7,
  },
  {
    nome: 'Gaita do Procurado', origem: 'original', ritmo: 'marcha', bpm: 138,
    melodia: `A4:3 C5 D5:2 E5:2 | G5:2 E5 D5 C5:2 A4:2 | D5:3 E5 D5 C5 A4:2 | G4:2 A4:6
      | A4:3 C5 D5:2 E5:2 | A5:2 G5 E5 D5:2 C5:2 | D5 E5 D5 C5 B4:2 G#4:2 | A4:6 r:2
      | E5 E5 r E5 G5:2 E5:2 | D5 D5 r D5 F5:2 D5:2 | C5 C5 r C5 E5:2 C5:2 | B4:2 D5:2 E5:4
      | E5 E5 r E5 A5:2 G5:2 | F5 E5 D5:2 F5 E5 D5:2 | C5:2 A4:2 B4:2 G#4:2 | A4:8`,
    acordes: 'Am C Dm Am Am F E Am C Dm Am E Am Dm E Am',
    tambores: 'T.x.s.xxT.x.s.xxT.x.s.xxT.T.s.xx', chanceTambores: 0.7,
  },
  {
    nome: 'Confusão no Mercado', origem: 'original', ritmo: 'giga', bpm: 186,
    melodia: `D5 A4 F4 D4 F4 A4 | D5 E5 F5 E5:2 C5 | Bb4 G4 Bb4 D5 C5 Bb4 | A4 C#5 E5 A5:3
      | D5 A4 F4 D4 F4 A4 | F5 E5 D5 C5:2 A4 | Bb4 D5 Bb4 A4 G4 E4 | D4:3 D5:3
      | F5:2 F5 F5 G5 A5 | G5:2 E5 C5:3 | F5 D5 Bb4 D5 F5 D5 | E5 C#5 A4 E5:3
      | F5 r F5 A5 G5 F5 | E5 r E5 G5 F5 E5 | D5 Bb4 G4 A4 C#5 E5 | D5:3 D4:3`,
    acordes: 'Dm C Gm A Dm F Gm Dm F C Bb A F C A Dm',
    tambores: 'T.x.x.s.x.x.T.x.T.s.x.t.', chanceTambores: 0.7,
  },
  {
    nome: 'Olho do Furacão', origem: 'original', ritmo: 'giga', bpm: 176,
    melodia: `B4 F#4 B4 D5 B4 D5 | C#5 A4 C#5 E5:3 | D5 B4 D5 G5 F#5 E5 | F#5 C#5 A#4 F#4:3
      | B4 F#4 B4 D5 B4 D5 | E5 C#5 E5 A5:3 | G5 F#5 E5 D5 C#5 A#4 | B4:3 r F#5 F#5
      | B5:2 A5 F#5 D5 F#5 | A5:2 G5 E5 C#5 E5 | G5:2 F#5 D5 B4 D5 | F#5 E5 C#5 A#4:3
      | B4 D5 F#5 B5 F#5 D5 | G4 B4 E5 G5 E5 B4 | A#4 C#5 F#5 E5 C#5 A#4 | B4:3 B4:3`,
    acordes: 'Bm A G F# Bm A F# Bm Bm A G F# Bm Em F# Bm',
    tambores: 'T...t.T...t.T...t.T.t.t.', chanceTambores: 0.7,
  },
  {
    nome: 'Até o Próximo Porto', origem: 'original', ritmo: 'valsa', bpm: 172,
    melodia: `C5:3 A4 F4:2 | G4:4 C5:2 | D5:3 C5 A4:2 | C5:6
      | Bb4:3 D5 C5:2 | A4:4 F4:2 | G4:2 A4:2 Bb4:2 | G4:6
      | C5:3 A4 F4:2 | G4:2 C5:2 E5:2 | F5:3 E5 D5:2 | C5:4 A4:2
      | Bb4:2 D5:2 F5:2 | E5:3 D5 C5 E5 | F5:6 | r:2 C5:2 D5:2
      | F5:4 D5:2 | E5:2 D5:2 C5:2 | C5:3 A4 C5:2 | D5:4 A4:2
      | Bb4:3 A4 G4:2 | C5:3 Bb4 G4:2 | A4:4 C5:2 | F4:4 C5:2
      | F5:3 G5 F5:2 | E5:4 G5:2 | E5:2 C#5:2 E5:2 | D5:4 F5:2
      | D5:3 C5 Bb4:2 | G4:2 A4:2 E4:2 | F4:6 | F4:4 r:2`,
    acordes: 'F C Dm Am Bb F Gm C F C Dm Am Bb C F F Bb C Am Dm Gm C F F Bb C A Dm Gm C F F',
    tambores: 'T...x...x...T...x...s.x.', chanceTambores: 0.7,
  },
  {
    nome: 'Batuque do Sol', origem: 'original', ritmo: 'giga', bpm: 172,
    melodia: `r:6 | r:6 | r:6 | r:6 | ${SOL.melodia}`,
    acordes: `- - - - ${SOL.acordes}`,
    tambores: 'T..T......T.T..T..T.....|......t.t.........t.tt.t|x.xx.xx.xx.xx.xx.xx.xx.x', chanceTambores: 1,
  },
  {
    nome: 'Batuque do Sol (sem tambores)', origem: 'original', ritmo: 'giga', bpm: 172, ...SOL,
    tambores: '.'.repeat(24), chanceTambores: 0,
  },
]

/** Só percussão: cada peça tem o seu desenho de dois compassos (`X` forte, `x` fraco).
 * A virada tem um compasso e diz quantos passos ele tem: 16, ou 12 no balanço de giga. */
export type Batucada = { nome: string; bpm: number; camadas: Partial<Record<Peca, string>>; virada: string }

/** Arranjos próprios inspirados em ritmos tradicionais. A peça `a` é uma sineta. */
export const BATUCADAS: Batucada[] = [
  {
    nome: 'Festival do Porto (festa de rua japonesa)', bpm: 132,
    camadas: {
      T: 'X...X...X.X.X...X...X...X.XXX.X.',
      t: '..x...x.....x.x...x...x.....x.xx',
      a: 'X...x...x...x...X...x...x...x...',
    },
    virada: 'X...X...X.X.XXXX',
  },
  {
    nome: 'Batucada do Bando (samba)', bpm: 116,
    camadas: {
      T: 'x.......X.......x.......X.....X.',
      t: 'x.x..x.x.x..x.x.x.x..x.x.x.xx.x.',
      s: 'X..x..x.X..x..x.X..x..x.X.x.x.xx',
      x: 'XxxXXxxXXxxXXxxXXxxXXxxXXxxXXxxX',
    },
    virada: 'X.XX.XX.X.XXXXXX',
  },
  {
    nome: 'Batuque do Sol (só tambores)', bpm: 172,
    camadas: {
      T: 'X..X......X.X..X..X.....',
      t: '......x.x.........X.xX.x',
      x: 'X.xx.xX.xx.xX.xx.xX.xx.x',
    },
    virada: 'X..X..X.XXXX',
  },
]

/** Quantas peças tocam em cada trecho de dois compassos: vão entrando aos poucos. */
const ENTRADAS = [1, 2, 9, 9, 9, 1, 2, 9, 9, 9]

export function batidasDe({ bpm, camadas, virada }: Batucada): { batidas: Batida[]; duracao: number } {
  const passo = 15 / bpm
  const compasso = virada.length
  const tempo = compasso === 12 ? 6 : 4
  const batidas: Batida[] = []
  const bate = (p: number, peca: Peca, sinal: string | undefined) => {
    if (sinal !== '.') batidas.push({ em: p * passo, peca, forca: sinal === 'X' ? 1 : 0.6 })
  }
  ENTRADAS.forEach((quantas, trecho) => {
    const pecas = (Object.keys(camadas) as Peca[]).slice(0, quantas)
    for (let k = 0; k < compasso * 2; k++) {
      const p = trecho * compasso * 2 + k
      // o último compasso de cada metade é a virada: todos juntos no tambor agudo
      if (trecho % 5 === 4 && k >= compasso) {
        bate(p, 't', virada[k - compasso])
        if (k % tempo === 0) bate(p, 'T', 'X')
      } else for (const peca of pecas) bate(p, peca, camadas[peca]![k])
    }
  })
  const fim = ENTRADAS.length * compasso * 2
  bate(fim, 'T', 'X')
  bate(fim, 't', 'X')
  return { batidas, duracao: (fim + compasso) * passo }
}

export type Voz = 'melodia' | 'baixo' | 'acorde'
/** `em` e `dur` em segundos a partir do começo da música. */
export type Nota = { em: number; dur: number; freq: number; voz: Voz }
export type Peca = 'T' | 't' | 's' | 'x' | 'a'
export type Batida = { em: number; peca: Peca; /** 0 a 1; os tempos do compasso são mais fortes */ forca: number }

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
export function partitura(m: Musica): { notas: Nota[]; batidas: Batida[]; duracao: number } {
  const colcheia = 30 / m.bpm
  const { colcheias, baixo, acorde } = RITMOS[m.ritmo]
  const acordes = m.acordes.split(' ')
  const notas: Nota[] = []
  const batidas: Batida[] = []
  const passos = colcheias * 2
  const linhas = m.tambores.split('|')
  const barras = compassos(m.melodia)
  barras.forEach((barra, b) => {
    const inicio = b * colcheias
    let em = inicio
    for (const { nota, dur } of barra) {
      if (nota !== null) notas.push({ em: em * colcheia, dur: dur * colcheia * 0.92, freq: freq(nota), voz: 'melodia' })
      em += dur
    }
    for (let k = 0; k < passos; k++) {
      for (const linha of linhas) {
        const peca = linha[(b % 2) * passos + k]
        if (peca !== '.') batidas.push({ em: (inicio + k / 2) * colcheia, peca: peca as Peca, forca: k % 4 === 0 ? 1 : 0.75 })
      }
    }
    const nome = acordes[b]!
    if (nome === '-') return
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
  return { notas: notas.sort((x, y) => x.em - y.em), batidas, duracao: barras.length * colcheias * colcheia }
}
