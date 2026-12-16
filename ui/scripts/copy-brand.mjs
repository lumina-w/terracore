// Copies the generated brand assets into a site's public folder, where they are served at
// the root (/favicon.ico, /icon-192.png...). web, page and docs call it before dev and build,
// so the icons have one source, this package, and no site keeps its own copy in git.
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const generated = new URL('../src/brands/terracore/generated/', import.meta.url)

export function copyBrand(publicDir) {
  const dest = publicDir instanceof URL ? fileURLToPath(publicDir) : publicDir
  mkdirSync(dest, { recursive: true })
  const files = readdirSync(generated)
  for (const name of files) copyFileSync(new URL(name, generated), `${dest}/${name}`)
  return files
}
