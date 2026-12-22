// Código de sala: 6 caracteres sem os que se confundem (0/O, 1/I/L), e o link de convite.
export const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const TAMANHO_CODIGO = 6

const VALIDO = new RegExp(`^[${ALFABETO}]{${TAMANHO_CODIGO}}$`)

export function gerarCodigo(): string {
  const bytes = crypto.getRandomValues(new Uint32Array(TAMANHO_CODIGO))
  return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join('')
}

/** Aceita minúsculas, espaços e hífens. Devolve null se não for um código possível. */
export function lerCodigo(texto: string): string | null {
  const limpo = texto.toUpperCase().replace(/[\s-]/g, '')
  return VALIDO.test(limpo) ? limpo : null
}

/** `base` é o endereço do app, ex.: `https://…/guerra_dos_melhores/`. */
export function montarLink(codigo: string, base: string): string {
  const url = new URL(base)
  url.search = ''
  url.hash = ''
  url.searchParams.set('sala', codigo)
  return url.href
}

export function codigoDoLink(endereco: string): string | null {
  return lerCodigo(new URL(endereco).searchParams.get('sala') ?? '')
}
