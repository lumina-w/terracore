import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastPairs, pairRatio } from '#ui/tokens/contrast'
import { tokens } from '#ui/tokens/tokens'

const root = join(import.meta.dirname, '..', '..')

describe('token contrast (WCAG 2.2 AA)', () => {
  for (const mode of ['light', 'dark'] as const) {
    it.each(contrastPairs.map((p) => [p.use, p] as const))(`${mode}: %s`, (_, pair) => {
      expect(pairRatio(pair, mode), `${pair.fg} on ${pair.bg}`).toBeGreaterThanOrEqual(pair.min)
    })
  }
})

describe('generated token files', () => {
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
})
