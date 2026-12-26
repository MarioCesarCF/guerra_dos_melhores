export type TipoCarta = 'personagem' | 'token' | 'local'

export type Categoria = 'ao_revelar' | 'constante' | 'condicional' | 'sem_habilidade'

/** Personagem ou token: tem custo e Poder. */
export type CartaDeJogo = {
  id: string
  nome: string
  tipo: 'personagem' | 'token'
  categoria: Categoria
  custo: number
  poder: number
  habilidade: string
  frase: string
  imagens: string[]
}

export type CartaLocal = {
  id: string
  nome: string
  tipo: 'local'
  habilidade: string
  frase: string
  imagens: string[]
}

export type Carta = CartaDeJogo | CartaLocal

/** Uma linha de "Como ler cada carta" do regras.md. `caso` só existe nas combinações. */
export type Explicacao = { caso?: string; texto: string }
