// Gera src/dados/cartas.json a partir de docs/cartas.csv. Falha (exit 1) se houver erro.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { converterCartas } from './cartas-lib'

const raiz = join(import.meta.dirname, '..')
const pastaArtes = join(raiz, 'assets/originais/artes-id')
const texto = readFileSync(join(raiz, 'docs/cartas.csv'), 'utf8')
const { cartas, erros } = converterCartas(texto, (arq) => existsSync(join(pastaArtes, arq)))

if (erros.length) {
  console.error(`cartas.csv tem ${erros.length} erro(s):\n- ${erros.join('\n- ')}`)
  process.exit(1)
}

writeFileSync(join(raiz, 'src/dados/cartas.json'), JSON.stringify(cartas, null, 2) + '\n')
const conta = (t: string) => cartas.filter((c) => c.tipo === t).length
console.log(`cartas.json: ${conta('personagem')} personagens, ${conta('token')} tokens, ${conta('local')} locais`)
