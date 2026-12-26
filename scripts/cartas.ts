// Gera src/dados/cartas.json (de docs/cartas.csv) e explicacoes.json (de docs/regras.md). Falha (exit 1) se houver erro.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { converterCartas } from './cartas-lib'
import { lerExplicacoes } from './explicacoes-lib'

const raiz = join(import.meta.dirname, '..')
const pastaArtes = join(raiz, 'assets/originais/artes-id')
const texto = readFileSync(join(raiz, 'docs/cartas.csv'), 'utf8')
const { cartas, erros } = converterCartas(texto, (arq) => existsSync(join(pastaArtes, arq)))

if (erros.length) {
  console.error(`cartas.csv tem ${erros.length} erro(s):\n- ${erros.join('\n- ')}`)
  process.exit(1)
}

const regras = lerExplicacoes(readFileSync(join(raiz, 'docs/regras.md'), 'utf8'), cartas)
if (regras.erros.length) {
  console.error(`regras.md tem ${regras.erros.length} erro(s) em "Como ler cada carta":\n- ${regras.erros.join('\n- ')}`)
  process.exit(1)
}

writeFileSync(join(raiz, 'src/dados/explicacoes.json'), JSON.stringify(regras.explicacoes, null, 2) + '\n')
writeFileSync(join(raiz, 'src/dados/cartas.json'), JSON.stringify(cartas, null, 2) + '\n')
const conta = (t: string) => cartas.filter((c) => c.tipo === t).length
console.log(`cartas.json: ${conta('personagem')} personagens, ${conta('token')} tokens, ${conta('local')} locais`)
