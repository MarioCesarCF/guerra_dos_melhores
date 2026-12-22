// Versão do motor: muda só quando mudam as regras ou as cartas. No online, os dois celulares calculam a
// partida, então precisam ter a mesma. Mudança só de tela não altera a versão.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const RAIZ = resolve(import.meta.dirname, '..')

export function versaoMotor(raiz = RAIZ): string {
  const motor = readdirSync(join(raiz, 'src/motor'), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .map((f) => `src/motor/${f.replaceAll('\\', '/')}`)
    .sort()
  const hash = createHash('sha256')
  for (const f of [...motor, 'src/dados/cartas.json']) {
    // fim de linha normalizado: Windows e CI têm de dar a mesma versão
    hash.update(f).update('\0').update(readFileSync(join(raiz, f), 'utf8').replaceAll('\r\n', '\n')).update('\0')
  }
  return hash.digest('hex').slice(0, 12)
}
