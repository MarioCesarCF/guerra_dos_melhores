// Que cartas cada carta ou local cria (ou no que transforma as outras), para o detalhe mostrar junto.
const CRIADAS: Record<string, string[]> = {
  chopper: ['rumble-ball', 'monster-point'],
  'rumble-ball': ['monster-point'],
  crocodile: ['areia'],
  arlong: ['homem-peixe'],
  kaido: ['pirata-bestial'],
  roger: ['one-piece'],
  buggy: ['mini-buggy'],
  sugar: ['boneco'],
  cracker: ['soldado-biscoito'],
  shirahoshi: ['rei-dos-mares'],
  sentomaru: ['pacifista'],
  dressrosa: ['boneco'],
  'ilha-dos-homens-peixe': ['homem-peixe'],
  'little-garden': ['gigante'],
}

export const criadasPor = (cartaId: string): string[] => CRIADAS[cartaId] ?? []
