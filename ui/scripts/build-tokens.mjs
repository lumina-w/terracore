// Generates src/styles/tokens.css (CSS custom properties), src/styles/theme.css
// (the Tailwind v4 @theme, semantic tokens only) and src/tokens/tokens.ts from the
// DTCG source src/tokens/tokens.tokens.json (React Design System Standard, section 4).
// `--check` writes nothing and fails when a generated file is out of date.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = join(root, 'src/tokens/tokens.tokens.json')
const cssPath = join(root, 'src/styles/tokens.css')
const themePath = join(root, 'src/styles/theme.css')
const tsPath = join(root, 'src/tokens/tokens.ts')
const namesPath = join(root, 'src/tokens/theme-names.ts')
const PREFIX = 'terracore'
const MODES_KEY = 'co.luminaw.modes'
const REDUCED_MOTION = new Set([
  'motion.duration.fast',
  'motion.duration.base',
  'motion.duration.slow',
])

const source = JSON.parse(readFileSync(sourcePath, 'utf8'))

function collect(node, path, inheritedType, out) {
  const type = node.$type ?? inheritedType
  if ('$value' in node) {
    out.set(path.join('.'), {
      path: path.join('.'),
      type,
      value: node.$value,
      dark: node.$extensions?.[MODES_KEY]?.dark,
      description: node.$description ?? '',
    })
    return
  }
  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith('$')) collect(child, [...path, key], type, out)
  }
}

const tokens = new Map()
collect(source, [], undefined, tokens)

// The icon set and its stroke are not a token category of the standard: they
// travel as an extension of the source and reach the code as constants.
const ICONS_KEY = 'co.luminaw.icons'
const icons = source.$extensions?.[ICONS_KEY]
if (typeof icons?.stroke !== 'number') throw new Error(`Missing $extensions.${ICONS_KEY}.stroke`)

const cssVar = (path) => `--${PREFIX}-${path.replaceAll('.', '-')}`
const isAlias = (v) => typeof v === 'string' && /^\{[^}]+\}$/.test(v)
const aliasPath = (v) => v.slice(1, -1)

function target(path) {
  const token = tokens.get(path)
  if (!token) throw new Error(`Unknown alias {${path}}`)
  return token
}

function resolve(value, seen = []) {
  if (!isAlias(value)) return value
  const path = aliasPath(value)
  if (seen.includes(path)) throw new Error(`Alias cycle: ${[...seen, path].join(' -> ')}`)
  return resolve(target(path).value, [...seen, path])
}

const dimension = (d) => `${d.value}${d.unit}`

/** The path of the token an alias chain ends at, so its value is written like that token's. */
function resolvedPath(path, value) {
  return isAlias(value) ? resolvedPath(aliasPath(value), target(aliasPath(value)).value) : path
}

// Font sizes are written in px in the source, as designers read them, and reach CSS in
// rem: text then follows the font size the person set in the browser, not only the zoom
// (WCAG 1.4.4). Spacing stays in px, so the layout grid does not grow with the text.
const ROOT_FONT_SIZE = 16
const REM_GROUPS = ['font.size.']
const inRem = (path) => path !== undefined && REM_GROUPS.some((g) => path.startsWith(g))

function dimensionCss(d, path) {
  if (!inRem(path)) return dimension(d)
  if (d.unit !== 'px') throw new Error(`${path} must be written in px; it is emitted in rem`)
  return `${d.value / ROOT_FONT_SIZE}rem`
}

function colorCss(c) {
  if (c.alpha === undefined || c.alpha === 1) return c.hex
  const [r, g, b] = c.components.map((x) => Math.round(x * 255))
  return `rgb(${r} ${g} ${b} / ${c.alpha})`
}

// A layer colour may point to a palette token: in CSS it stays a var(), in the
// resolved records it becomes the colour itself.
function shadowCss(s, asVar) {
  const color = (c) =>
    isAlias(c) ? (asVar ? `var(${cssVar(aliasPath(c))})` : colorCss(resolve(c))) : colorCss(c)
  const one = (x) =>
    `${dimension(x.offsetX)} ${dimension(x.offsetY)} ${dimension(x.blur)} ${dimension(x.spread)} ${color(x.color)}`
  return Array.isArray(s) ? s.map(one).join(', ') : one(s)
}

function literal(type, value, asVar = true, path = undefined) {
  switch (type) {
    case 'color':
      return colorCss(value)
    case 'dimension':
      return dimensionCss(value, path)
    case 'duration':
      return dimension(value)
    case 'cubicBezier':
      return `cubic-bezier(${value.join(', ')})`
    case 'fontFamily':
      return (Array.isArray(value) ? value : [value])
        .map((f) => (/\s/.test(f) && !f.startsWith('ui-') ? `'${f}'` : f))
        .join(', ')
    case 'shadow':
      return shadowCss(value, asVar)
    case 'fontWeight':
    case 'number':
      return String(value)
    default:
      throw new Error(`Unsupported $type ${type}`)
  }
}

// An alias stays a var() reference, so a mode only repoints the semantic tier.
const cssValue = (type, value, path) =>
  isAlias(value) ? `var(${cssVar(aliasPath(value))})` : literal(type, value, true, path)

const TYPOGRAPHY_PARTS = {
  fontFamily: 'font-family',
  fontSize: 'font-size',
  fontWeight: 'font-weight',
  lineHeight: 'line-height',
  letterSpacing: 'letter-spacing',
}

function declarations(token, mode) {
  const value = mode === 'dark' ? token.dark : token.value
  // A text role that aliases another one points each of its parts at the other's.
  if (token.type === 'typography' && isAlias(value)) {
    return Object.values(TYPOGRAPHY_PARTS).map(
      (part) => `  ${cssVar(token.path)}-${part}: var(${cssVar(aliasPath(value))}-${part});`,
    )
  }
  if (token.type === 'typography') {
    return Object.entries(TYPOGRAPHY_PARTS).map(
      ([key, part]) =>
        `  ${cssVar(token.path)}-${part}: ${cssValue(target(aliasPath(value[key])).type, value[key])};`,
    )
  }
  return [`  ${cssVar(token.path)}: ${cssValue(token.type, value, token.path)};`]
}

const all = [...tokens.values()]
const withDark = all.filter((t) => t.dark !== undefined)
const darkBlock = withDark.flatMap((t) => declarations(t, 'dark'))

const css = [
  '/* Generated by scripts/build-tokens.mjs from tokens.tokens.json. Do not edit. */',
  '',
  ":root,\n[data-theme='light'] {",
  '  color-scheme: light;',
  ...all.flatMap((t) => declarations(t, 'light')),
  '}',
  '',
  "[data-theme='dark'] {",
  '  color-scheme: dark;',
  ...darkBlock,
  '}',
  '',
  '@media (prefers-color-scheme: dark) {',
  "  :root:not([data-theme='light']) {",
  '    color-scheme: dark;',
  ...darkBlock.map((line) => `  ${line}`),
  '  }',
  '}',
  '',
  '@media (prefers-reduced-motion: reduce) {',
  '  :root {',
  ...[...REDUCED_MOTION].map((p) => `    ${cssVar(p)}: 0ms;`),
  '  }',
  '}',
  '',
].join('\n')

// Raw scales are primitive; a token named by its purpose is semantic.
const PRIMITIVE_GROUPS = [
  'palette.',
  'font.family.',
  'font.size.',
  'font.weight.',
  'font.line-height.',
  'font.tracking.',
]
const SCALED_GROUPS = ['space.', 'radius.', 'shadow.']

function tier(token) {
  if (PRIMITIVE_GROUPS.some((g) => token.path.startsWith(g))) return 'primitive'
  if (SCALED_GROUPS.some((g) => token.path.startsWith(g)))
    return isAlias(token.value) ? 'semantic' : 'primitive'
  return 'semantic'
}

function resolvedCss(token, mode) {
  const value = mode === 'dark' ? token.dark : token.value
  if (value === undefined) return undefined
  if (token.type === 'typography') return undefined
  return literal(token.type, resolve(value), false, resolvedPath(token.path, value))
}

const records = all.map((t) => {
  const record = {
    path: t.path,
    cssVar: cssVar(t.path),
    tier: tier(t),
    type: t.type,
    description: t.description,
  }
  if (isAlias(t.value)) record.alias = aliasPath(t.value)
  const light = resolvedCss(t, 'light')
  if (light !== undefined) record.value = light
  if (t.dark !== undefined) {
    record.darkAlias = isAlias(t.dark) ? aliasPath(t.dark) : undefined
    record.dark = resolvedCss(t, 'dark')
  }
  return record
})

const ts = [
  '// Generated by scripts/build-tokens.mjs from tokens.tokens.json. Do not edit.',
  '',
  "export type TokenTier = 'primitive' | 'semantic'",
  '',
  'export interface TokenRecord {',
  '  /** Dotted path in tokens.tokens.json. */',
  '  path: string',
  '  cssVar: string',
  '  tier: TokenTier',
  '  type: string',
  '  description: string',
  '  /** Token this one points to, light mode. */',
  '  alias?: string',
  '  /** Resolved light value, as CSS. */',
  '  value?: string',
  '  darkAlias?: string',
  '  /** Resolved dark value, as CSS, when the token changes with the mode. */',
  '  dark?: string',
  '}',
  '',
  `export const tokens: readonly TokenRecord[] = ${JSON.stringify(records, null, 2)}`,
  '',
  `export type TokenPath = ${records.map((r) => `'${r.path}'`).join(' | ')}`,
  '',
  `/** Icon set of the library and the stroke width every outline icon is drawn with. */`,
  `export const iconSet = ${JSON.stringify(icons.set)}`,
  `export const iconStroke = ${icons.stroke}`,
  '',
].join('\n')

// Tailwind namespace for each semantic group. Durations and z-index layers have no
// theme namespace in Tailwind, so they become utilities (see `utilities` below).
function themeLines(token) {
  const v = `var(${cssVar(token.path)})`
  const [group, ...rest] = token.path.split('.')
  const name = rest.join('-')
  switch (group) {
    case 'color':
      return [`  --color-${name}: ${v};`]
    case 'space':
      // The grid unit is Tailwind's base spacing, so numeric utilities are multiples of it.
      return name === 'unit' ? [`  --spacing: ${v};`] : [`  --spacing-${name}: ${v};`]
    case 'radius':
      return [`  --radius-${name}: ${v};`]
    case 'shadow':
      return [`  --shadow-${name}: ${v};`]
    case 'breakpoint':
      // Media queries cannot read custom properties, so breakpoints are literal values.
      return [`  --breakpoint-${name}: ${resolvedCss(token, 'light')};`]
    case 'font':
      return rest[0] === 'role' ? [`  --font-${rest[1]}: ${v};`] : []
    case 'motion':
      return rest[0] === 'easing' ? [`  --ease-${rest[1]}: ${v};`] : []
    case 'text':
      return [
        `  --text-${name}: var(${cssVar(token.path)}-font-size);`,
        `  --text-${name}--line-height: var(${cssVar(token.path)}-line-height);`,
        `  --text-${name}--font-weight: var(${cssVar(token.path)}-font-weight);`,
        `  --text-${name}--letter-spacing: var(${cssVar(token.path)}-letter-spacing);`,
      ]
    default:
      return []
  }
}

// Tailwind's own scales are reset, so a utility reaches a semantic token or
// nothing: `bg-red-600`, `text-sm`, `font-bold`, `rounded-md` or `shadow-md` do not
// exist. Only the numeric spacing stays, as multiples of space.unit (`--spacing`).
const RESET = [
  'color',
  'font',
  'font-weight',
  'text',
  'leading',
  'tracking',
  'radius',
  'shadow',
  'inset-shadow',
  'drop-shadow',
  'text-shadow',
  'ease',
  'breakpoint',
].map((ns) => `  --${ns}-*: initial;`)

// Defaults Tailwind applies with no utility: the page font and a bare `transition`.
const DEFAULTS = [
  '  --default-font-family: var(--font-body);',
  '  --default-mono-font-family: var(--font-code);',
  `  --default-transition-duration: var(${cssVar('motion.duration.fast')});`,
  `  --default-transition-timing-function: var(${cssVar('motion.easing.standard')});`,
]

const semantic = all.filter((t) => tier(t) === 'semantic')
const durations = semantic.filter((t) => t.path.startsWith('motion.duration.'))
const layers = semantic.filter((t) => t.path.startsWith('z.'))
const lastPart = (t) => t.path.split('.').at(-1)
const utilities = [
  ...durations.map(
    // --tw-duration too, as Tailwind's own duration-* sets it: `transition` reads it,
    // so the order of the two utilities in the stylesheet does not matter.
    (t) =>
      `@utility duration-${lastPart(t)} {\n  --tw-duration: var(${cssVar(t.path)});\n  transition-duration: var(${cssVar(t.path)});\n}`,
  ),
  ...layers.map((t) => `@utility z-${lastPart(t)} {\n  z-index: var(${cssVar(t.path)});\n}`),
]

const theme = [
  '/* Generated by scripts/build-tokens.mjs from tokens.tokens.json. Do not edit. */',
  "/* Semantic tokens only, over a reset of Tailwind's scales: a utility reaches a */",
  '/* semantic token or nothing. The numeric spacing stays, as multiples of space.unit. */',
  '',
  "@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));",
  '',
  '@theme {',
  ...RESET,
  ...DEFAULTS,
  ...semantic.flatMap(themeLines),
  '}',
  '',
  ...utilities.flatMap((u) => [u, '']),
].join('\n')

// Names of the semantic theme values, so `cn` (tailwind-merge) tells a text style
// from a colour (`text-action-sm` and `text-action`) and merges token classes.
const themeNames = { color: [], text: [], radius: [], shadow: [], spacing: [], duration: [], z: [] }
for (const token of all.filter((t) => tier(t) === 'semantic')) {
  const [group, ...rest] = token.path.split('.')
  const name = rest.join('-')
  if (group === 'color') themeNames.color.push(name)
  else if (group === 'text') themeNames.text.push(name)
  else if (group === 'radius') themeNames.radius.push(name)
  else if (group === 'shadow') themeNames.shadow.push(name)
  else if (group === 'space' && name !== 'unit') themeNames.spacing.push(name)
  else if (group === 'motion' && rest[0] === 'duration') themeNames.duration.push(rest[1])
  else if (group === 'z') themeNames.z.push(name)
}
const names = [
  '// Generated by scripts/build-tokens.mjs from tokens.tokens.json. Do not edit.',
  '',
  ...Object.entries(themeNames).map(
    ([key, list]) => `export const ${key}Names = ${JSON.stringify(list)} as const`,
  ),
  '',
].join('\n')

const outputs = [
  [cssPath, css],
  [themePath, theme],
  [tsPath, ts],
  [namesPath, names],
]

if (process.argv.includes('--check')) {
  const stale = outputs.filter(([path, content]) => {
    try {
      return readFileSync(path, 'utf8') !== content
    } catch {
      return true
    }
  })
  if (stale.length) {
    console.error(
      `Out of date: ${stale.map(([p]) => p.slice(root.length + 1)).join(', ')}. Run pnpm run tokens:build.`,
    )
    process.exit(1)
  }
  console.log('Generated token files are up to date.')
} else {
  for (const [path, content] of outputs) writeFileSync(path, content)
  console.log(`Wrote ${tokens.size} tokens.`)
}
