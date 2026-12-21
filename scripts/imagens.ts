// Converte assets/originais/artes-id/*.png em public/img/*.webp (mesma resolução, qualidade ~80).
// Aplica a rotação de docs/artes.csv (locais). Só reconverte o que mudou.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'
import sharp from 'sharp'

const origem = 'assets/originais/artes-id'
const destino = 'public/img'

const rotacoes = new Map<string, number>()
for (const linha of readFileSync('docs/artes.csv', 'utf8').split(/\r?\n/).slice(1)) {
  const [imagem, , rot] = linha.split(',')
  if (imagem && rot) rotacoes.set(imagem, Number(rot))
}

mkdirSync(destino, { recursive: true })
let feitas = 0
for (const arq of readdirSync(origem).filter((f) => f.endsWith('.png'))) {
  const saida = join(destino, `${basename(arq, '.png')}.webp`)
  const fonte = Math.max(statSync(join(origem, arq)).mtimeMs, statSync('docs/artes.csv').mtimeMs)
  if (existsSync(saida) && statSync(saida).mtimeMs > fonte) continue
  const rot = rotacoes.get(arq) ?? 0
  let img = sharp(join(origem, arq))
  if (rot) img = img.rotate(rot)
  await img.webp({ quality: 80 }).toFile(saida)
  feitas++
}
console.log(`imagens: ${feitas} convertidas, ${readdirSync(destino).length} em ${destino}`)
