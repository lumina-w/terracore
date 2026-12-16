import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastPairs, pairRatio } from '#ui/tokens/contrast'
import { tokens } from '#ui/tokens/tokens'

const root = join(import.meta.dirname, '..', '..')

describe('token contrast (WCAG 2.2 AA)', () => {
  for (const mode of ['light', 'dark'] as const) {
    const enforced = contrastPairs.filter((p) => !p.informative)
    it.each(enforced.map((p) => [p.use, p] as const))(`${mode}: %s`, (_, pair) => {
      expect(pairRatio(pair, mode), `${pair.fg} on ${pair.bg}`).toBeGreaterThanOrEqual(pair.min)
    })
  }
})

describe('generated token files', () => {
  // Text follows the font size the person set in the browser (WCAG 1.4.4).
  it.each(tokens.filter((t) => t.path.startsWith('font.size.')).map((t) => [t.path, t]))(
    '%s is emitted in rem',
    (_, token) => expect(token.value).toMatch(/^\d*\.?\d+rem$/),
  )

  it('match tokens.tokens.json', () => {
    expect(() =>
      execFileSync(process.execPath, [join(root, 'scripts/build-tokens.mjs'), '--check'], {
        stdio: 'pipe',
      }),
    ).not.toThrow()
  })
})

describe('component sources', () => {
  const primitiveVars = tokens.filter((t) => t.tier === 'primitive').map((t) => t.cssVar)
  const layers = ['atoms', 'molecules', 'organisms', 'templates'].map((d) => join(root, 'src', d))

  const files = layers.flatMap(function walk(dir: string): string[] {
    try {
      return readdirSync(dir).flatMap((name: string) => {
        const path = join(dir, name)
        return statSync(path).isDirectory() ? walk(path) : /\.(tsx?|css)$/.test(name) ? [path] : []
      })
    } catch {
      return []
    }
  })

  // The layers are empty until the atoms phase; an empty suite fails in Vitest.
  if (files.length === 0) it.todo('component sources arrive with the atoms phase')

  it.each(files.map((f) => [f.slice(root.length + 1), f]))(
    '%s uses no primitive token',
    (_, file) => {
      const source = readFileSync(file, 'utf8')
      expect(primitiveVars.filter((v) => source.includes(v))).toEqual([])
    },
  )

  // Section 3.5: a component composes tokens and nothing else. An arbitrary value
  // (`h-[46px]`, `text-[#d97706]`) or Tailwind's own palette (`bg-red-600`) would
  // bypass the foundations. Variant selectors (`data-[state=checked]:`) are not
  // values, and a brand mark keeps its owner's colours.
  const components = files.filter((f) => !/\.(stories|test)\.tsx?$/.test(f))
  const arbitrary =
    /(?<!data|aria|group-data|peer-data|has|supports)-\[(?!var\(--terracore-)[^\]]+\]/g
  const palette =
    /\b(?:bg|text|border|ring|outline|fill|stroke|from|to|via|shadow|decoration|divide|accent|caret)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}|white|black)\b/g
  const hex = /#[0-9a-f]{3,8}\b/gi

  it.each(components.map((f) => [f.slice(root.length + 1), f]))(
    '%s uses no arbitrary value, default palette colour or literal colour',
    (name, file) => {
      const source = readFileSync(file, 'utf8')
      expect(source.match(arbitrary) ?? []).toEqual([])
      expect(source.match(palette) ?? []).toEqual([])
      if (!name.endsWith('brand-icons.tsx')) expect(source.match(hex) ?? []).toEqual([])
    },
  )
  // Section 4, rule 6: under forced colours the system drops every box-shadow and
  // repaints every fill. A shadow that draws an edge or an elevation needs a border
  // there too, and a focus indicator drawn as a ring (a box-shadow) needs an outline.
  // The shared fragments live in lib/styles.ts; a component may also inline them.
  const styles = readFileSync(join(root, 'src', 'lib', 'styles.ts'), 'utf8')
  // The imports are dropped first: a fragment counts where it is used, not where it is named.
  const withFragments = (source: string) =>
    source
      .replace(/^import[\s\S]*?from '[^']+'$/gm, '')
      .replace(/\bforcedColorsBorder\b/g, 'forced-colors:border')
      .replace(/\bforcedColorsFocus\b/g, 'forced-colors:focus-visible:outline-solid')
      .replace(/\bfocusRing\b/g, 'focus-visible:outline-solid')

  it('lib/styles.ts defines the forced-colours fragments', () => {
    expect(styles).toMatch(/forcedColorsBorder = 'forced-colors:border'/)
    expect(styles).toMatch(/forcedColorsFocus =\s+'forced-colors:focus-visible:outline-solid/)
  })

  it.each(components.map((f) => [f.slice(root.length + 1), f]))(
    '%s keeps its edges and its focus under forced colours',
    (_, file) => {
      const source = withFragments(readFileSync(file, 'utf8'))
      if (/\bshadow-(?:raised|overlay|modal)\b/.test(source))
        expect(source, 'a shadow without a border').toMatch(
          /(?<![\w-])(?:forced-colors:)?border(?![\w-])/,
        )
      if (/focus-visible:ring-/.test(source))
        expect(source, 'a focus ring without an outline').toMatch(/focus-visible:outline-solid/)
    },
  )
})

// Section 6.1: a Foundations page shows values through the token blocks, never a
// copy that drifts when a token changes. A length, a duration or a colour written
// into the prose is such a copy.
describe('Foundations pages', () => {
  const dir = join(root, 'src', 'foundations')
  const pages = readdirSync(dir).filter((f) => f.endsWith('.mdx'))

  it('exist', () => expect(pages.length).toBeGreaterThan(0))

  it.each(pages)('%s writes no value by hand', (page) => {
    const source = readFileSync(join(dir, page), 'utf8')
    expect(source.match(/\b\d+(?:\.\d+)?\s?(?:px|rem|em|ms|s)\b/g) ?? []).toEqual([])
    expect(source.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([])
    expect(source.match(/\b(?:rgb|hsl|oklch)a?\(/gi) ?? []).toEqual([])
  })
})
