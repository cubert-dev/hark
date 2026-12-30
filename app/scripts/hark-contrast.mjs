#!/usr/bin/env node
/**
 * Contraste WCAG AA de los pares texto/fondo de la interfaz, leídos de los tokens reales de
 * app/src/renderer/src/styles.css (no de una copia en el script).
 *
 * Uso: node scripts/hark-contrast.mjs
 * Sale con código 1 si algún par baja de 4.5:1, o si un par no se puede medir porque el token falta o
 * no es un color plano (un requisito que no se puede verificar no es un requisito cumplido).
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(join(here, '..', 'src', 'renderer', 'src', 'styles.css'), 'utf8')

/** Bloques del CSS: { selectors: [...], dark, decls: {} }, con los bloques anidados dentro de sus padres. */
function parse(text) {
  const blocks = []
  const stack = []
  let buf = ''
  for (const ch of text) {
    buf += ch
    if (ch === '{') {
      // el selector es lo que sigue al último ; o llave: lo de antes son at-rules (@import, @media…)
      const raw = buf.slice(0, -1)
      const selector = raw.slice(Math.max(raw.lastIndexOf(';'), raw.lastIndexOf('}'), raw.lastIndexOf('{')) + 1).trim()
      const parent = stack[stack.length - 1]
      const dark = !!parent?.dark || /prefers-color-scheme:[^;{]*dark/i.test(selector)
      stack.push({ selector, dark: !!dark, decls: {}, parent })
      buf = ''
      continue
    }
    if (ch === '}') {
      const done = stack.pop()
      if (done) blocks.push(done)
      buf = ''
      continue
    }
    if (ch === ';' && stack.length) {
      // buf incluye el ; que acaba de llegar: se mira la declaración sin él
      const raw = buf.slice(0, -1)
      const decl = raw.slice(Math.max(raw.lastIndexOf('{'), raw.lastIndexOf(';')) + 1)
      const m = /^\s*--([a-z0-9-]+)\s*:\s*([\s\S]+)$/.exec(decl)
      if (m) stack[stack.length - 1].decls[m[1]] = m[2].trim()
      buf = ''
      continue
    }
  }
  return blocks
}

// los comentarios llevan llaves y dos puntos: fuera antes de parsear
const blocks = parse(css.replace(/\/\*[\s\S]*?\*\//g, ''))

/** Los tokens de un tema: :root primero, y encima los de :root:not(.widget) (la ventana principal). */
function tokens(dark) {
  const pick = selector => {
    const out = {}
    for (const b of blocks) if (b.dark === dark && b.selector === selector) Object.assign(out, b.decls)
    return out
  }
  const base = pick(':root')
  return { ...base, ...pick(':root:not(.widget)'), ...base }
}

const asHex = value => (typeof value === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? value : null)
function channel(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
function luminance(c) {
  const h = c.length === 9 ? c.slice(0, 7) : c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c
  const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** un token a HEX: plano, o a través de un var(--x) del mismo tema */
function resolve(map, name, seen = new Set()) {
  if (seen.has(name)) return null
  seen.add(name)
  const raw = map[name]
  const plain = asHex(raw)
  if (plain) return plain
  const ref = /^var\(--([a-z0-9-]+)\)$/.exec(raw ?? '')
  return ref ? resolve(map, ref[1], seen) : null
}

const PAIRS = [
  ['claro', 'ink', 'bg', 4.5], ['claro', 'muted', 'bg', 4.5], ['claro', 'ink', 'card', 4.5],
  ['claro', 'primary-ink', 'primary', 4.5], ['claro', 'accent', 'bg', 4.5], ['claro', 'danger', 'bg', 4.5],
  ['oscuro', 'ink', 'bg', 4.5], ['oscuro', 'muted', 'bg', 4.5], ['oscuro', 'ink', 'card', 4.5],
  ['oscuro', 'accent', 'bg', 4.5], ['oscuro', 'accent', 'card', 4.5], ['oscuro', 'danger', 'bg', 4.5],
  ['claro', 'pill-ink', 'pill', 4.5], ['oscuro', 'pill-ink', 'pill', 4.5],
]

let failed = 0
for (const [theme, fgName, bgName, need] of PAIRS) {
  const map = tokens(theme === 'oscuro')
  const fg = resolve(map, fgName), bg = resolve(map, bgName)
  if (!fg || !bg) {
    failed++
    console.log(`FALLA ${theme.padEnd(7)} ${fgName}/${bgName}: el token no existe o no es un color plano (${map[fgName] ?? '—'} / ${map[bgName] ?? '—'})`)
    continue
  }
  const r = ratio(fg, bg)
  const ok = r >= need
  if (!ok) failed++
  console.log(`${ok ? 'ok   ' : 'FALLA'} ${theme.padEnd(7)} ${fgName.padEnd(11)} ${fg} sobre ${bgName.padEnd(7)} ${bg}  ${r.toFixed(2)}:1 (mín ${need})`)
}
console.log(failed ? `\n${failed} par(es) con problema` : `\nTodos los pares cumplen AA (4.5:1)`)
process.exit(failed ? 1 : 0)
