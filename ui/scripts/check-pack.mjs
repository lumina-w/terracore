// Fails when the package tarball would carry anything but the sources its
// exports point to (React Design System Standard, section 8). The package is
// consumed as sources inside the monorepo, so those sources are what ships.
import { execFileSync } from 'node:child_process'

const allowed =
  /^(LICENSE|package\.json|README\.md|CHANGELOG\.md|src\/(atoms|lib|styles|tokens)\/[^/]+|src\/brands\/terracore\/generated\/[^/]+|scripts\/copy-brand\.d?\.?m[jt]s)$/
const banned = /\.(test|stories)\.[jt]sx?$|\.mdx$/

const pack = [
  JSON.parse(execFileSync('pnpm', ['pack', '--dry-run', '--json'], { encoding: 'utf8' })),
].flat()[0]
const files = pack.files.map((f) => f.path)
const wrong = files.filter((f) => !allowed.test(f) || banned.test(f))
if (wrong.length) {
  console.error(`The tarball would ship files outside the exported sources:\n${wrong.join('\n')}`)
  process.exit(1)
}
console.log(`Tarball holds ${files.length} files, all exported sources.`)
