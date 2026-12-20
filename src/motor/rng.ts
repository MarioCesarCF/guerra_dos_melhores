// mulberry32: o estado do gerador é um inteiro guardado no Estado.
export function proximo(semente: number): [number, number] {
  const s = (semente + 0x6d2b79f5) | 0
  let t = s
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s]
}
