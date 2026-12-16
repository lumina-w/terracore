import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

const root = join(import.meta.dirname, '..', '..')
const generated = join(root, 'src/brands/terracore/generated')

// What each served file must be: the manifests, the HTML heads and the stores read these sizes.
const expected: Record<string, { format: string; width: number; height: number; opaque?: true }> = {
  'apple-touch-icon.png': { format: 'png', width: 180, height: 180, opaque: true },
  'favicon-16x16.png': { format: 'png', width: 16, height: 16 },
  'favicon-32x32.png': { format: 'png', width: 32, height: 32 },
  'icon-192.png': { format: 'png', width: 192, height: 192 },
  'icon-512.png': { format: 'png', width: 512, height: 512 },
  'icon-maskable-192.png': { format: 'png', width: 192, height: 192, opaque: true },
  'icon-maskable-512.png': { format: 'png', width: 512, height: 512, opaque: true },
  'logo-128.webp': { format: 'webp', width: 128, height: 128 },
  'logo-256.webp': { format: 'webp', width: 256, height: 256 },
  'logo-512.png': { format: 'png', width: 512, height: 512 },
  'logo-512.webp': { format: 'webp', width: 512, height: 512 },
  'og-image.png': { format: 'png', width: 1200, height: 630, opaque: true },
}

describe('generated brand assets', () => {
  it('match the master logo and the color.bg token', () => {
    expect(() =>
      execFileSync(process.execPath, [join(root, 'scripts/build-brand.mjs'), '--check'], {
        stdio: 'pipe',
      }),
    ).not.toThrow()
  }, 60_000)

  it.each(Object.entries(expected))('%s has its format and size', async (name, want) => {
    const meta = await sharp(join(generated, name)).metadata()
    expect([meta.format, meta.width, meta.height]).toEqual([want.format, want.width, want.height])
    // An icon the platform crops or shows on its own background cannot be transparent.
    if (want.opaque) expect((await sharp(join(generated, name)).stats()).isOpaque).toBe(true)
  })

  it('favicon.ico holds the 16, 32 and 48 pixel images', () => {
    const ico = readFileSync(join(generated, 'favicon.ico'))
    expect([ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([1, 3])
    expect([0, 1, 2].map((i) => ico.readUInt8(6 + 16 * i))).toEqual([16, 32, 48])
  })
})

describe('copyBrand', () => {
  // Run the way the sites run it: a plain node process, outside the Vite module graph.
  it('copies every generated file into the public folder', () => {
    const dest = mkdtempSync(join(tmpdir(), 'brand-'))
    const script = pathToFileURL(join(root, 'scripts/copy-brand.mjs')).href
    try {
      execFileSync(process.execPath, [
        '--input-type=module',
        '-e',
        `import { copyBrand } from '${script}'; copyBrand(process.argv[1])`,
        dest,
      ])
      expect(readdirSync(dest).sort()).toEqual(readdirSync(generated).sort())
    } finally {
      rmSync(dest, { recursive: true, force: true })
    }
  })
})
