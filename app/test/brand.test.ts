import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCALES } from '../src/shared/i18n'

/** La marca ajena no puede aparecer donde el usuario la lea. Se parte el literal para no marcarse a sí mismo. */
const FOREIGN = ['Yogu', 'rt'].join('')
const root = join(__dirname, '..')
const repo = join(root, '..')

const files = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) {
      if (['node_modules', 'dist', 'out', 'native'].includes(entry)) continue
      files(path, out)
    } else if (/\.(ts|tsx|json|css|html)$/.test(entry)) {
      out.push(path)
    }
  }
  return out
}
const relative = (path: string) => path.slice(root.length + 1)

describe('marca propia', () => {
  it('no deja la marca ajena en el código ni en las tablas de idioma', () => {
    const offenders = files(join(root, 'src'))
      .concat(files(join(root, 'test')))
      .filter((path) => !path.endsWith('brand.test.ts'))
      .filter((path) => readFileSync(path, 'utf8').includes(FOREIGN))
      .map(relative)
    expect(offenders).toEqual([])
    expect(LOCALES.length).toBeGreaterThan(30)
  })

  it('conserva la licencia MIT original y el aviso de marcas de Frigade', () => {
    expect(readFileSync(join(repo, 'LICENSE'), 'utf8')).toContain('Copyright (c) 2026 Frigade')
    expect(readFileSync(join(repo, 'TRADEMARKS.md'), 'utf8')).toContain('trademarks of Frigade Inc.')
  })

  it('el README dice que es un fork y cómo se instala sin firma', () => {
    const readme = readFileSync(join(repo, 'README.md'), 'utf8')
    expect(readme).toContain('fork interno')
    expect(readme).toContain('Abrir')
    expect(readme).toContain('Smart App Control')
  })
})
