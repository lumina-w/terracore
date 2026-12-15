import { tokens, type TokenPath } from '#ui/tokens/tokens'

export type Mode = 'light' | 'dark'

export interface ContrastPair {
  fg: TokenPath
  bg: TokenPath
  /** WCAG 2.2 AA: 4.5 for text, 3 for large text, non-text UI and focus indicators. */
  min: 4.5 | 3
  use: string
  /**
   * Shown with its ratio against the minimum but not enforced: WCAG 1.4.3 and 1.4.11
   * exempt inactive controls, so a disabled colour may stay under it on purpose.
   */
  informative?: true
}

// The pairs are built from the colour roles, read from the token names, so a role
// added to tokens.tokens.json joins every pair its kind belongs to without a list
// to keep in step here.
const colors = tokens.filter((t) => t.path.startsWith('color.')).map((t) => t.path as TokenPath)
const name = (path: TokenPath) => path.slice('color.'.length)
const has = (n: string) => colors.includes(`color.${n}` as TokenPath)
const color = (n: string) => `color.${n}` as TokenPath

/**
 * Status tones: a tone with its own text colour and soft fill (success, danger...).
 * The brand roles have both too, but also a hover state, since they fill controls.
 */
const states = colors
  .map(name)
  .filter((n) => has(`fg-${n}`) && has(`${n}-subtle`) && !has(`${n}-hover`))
/** Page and card backgrounds content sits on. */
const surfaces = colors.filter((p) => /^(bg|surface(-muted)?)$/.test(name(p)))
/** Brand tints a row, a selected option or a chip can take. */
const tints = colors.filter(
  (p) => /^(?!fg-).+-subtle$/.test(name(p)) && !states.includes(name(p).replace(/-subtle$/, '')),
)
/** Text colours for content (not a label on a fill, not a status text). */
const textRoles = [
  ...colors
    .filter((p) => /^fg(-|$)/.test(name(p)))
    .filter((p) => {
      const n = name(p)
      return !/^fg-(on-|inverse|disabled)/.test(n) && !states.includes(n.slice(3))
    }),
  // The action colour is also a text colour: outline buttons and links.
  color('action'),
]
/** Each "on" colour and the fills it labels: the role, its -action fill when it has one, and their states. */
const onPairs = colors
  .map(name)
  .filter((n) => n.startsWith('fg-on-'))
  .flatMap((on) => {
    const role = on.slice('fg-on-'.length)
    const base = has(`${role}-action`) ? `${role}-action` : role
    return ['', '-hover', '-active']
      .filter((s) => has(`${base}${s}`))
      .map((s) => [color(on), color(`${base}${s}`)] as const)
  })

const pair = (
  fg: TokenPath,
  bg: TokenPath,
  min: 4.5 | 3,
  use: string,
  informative?: true,
): ContrastPair => ({ fg, bg, min, use, ...(informative && { informative }) })

const on = (bg: TokenPath) => `on ${name(bg)}`

// Section 4, rule 5: every text and background pair the semantic tier defines. The
// focus ring is drawn with an offset, so it sits on whatever is around the control:
// any surface or tint, and the inverse surface, where the inverse ring is used.
export const contrastPairs: readonly ContrastPair[] = [
  ...textRoles.flatMap((fg) =>
    [...surfaces, ...tints].map((bg) => pair(fg, bg, 4.5, `Text (${name(fg)}) ${on(bg)}`)),
  ),
  ...onPairs.map(([fg, bg]) => pair(fg, bg, 4.5, `Label ${on(bg)}`)),
  pair(color('fg-inverse'), color('surface-inverse'), 4.5, 'Text on the inverse surface'),
  ...states.flatMap((s) => [
    pair(color(`fg-${s}`), color(`${s}-subtle`), 4.5, `${s} message or badge`),
    ...surfaces.map((bg) => pair(color(`fg-${s}`), bg, 4.5, `${s} text ${on(bg)}`)),
    ...surfaces.map((bg) => pair(color(s), bg, 3, `${s} icon or dot ${on(bg)}`)),
  ]),
  ...surfaces.map((bg) => pair(color('border-strong'), bg, 3, `Control outline ${on(bg)}`)),
  ...[...surfaces, ...tints].map((bg) => pair(color('focus'), bg, 3, `Focus ring ${on(bg)}`)),
  pair(color('focus-inverse'), color('surface-inverse'), 3, 'Focus ring on the inverse surface'),
  pair(color('fg-disabled'), color('surface-disabled'), 3, 'Disabled label', true),
  pair(color('border-disabled'), color('surface'), 3, 'Disabled outline', true),
]

const byPath = new Map(tokens.map((t) => [t.path, t]))

export function colorOf(path: TokenPath, mode: Mode): string {
  const token = byPath.get(path)
  const value = mode === 'dark' ? (token?.dark ?? token?.value) : token?.value
  if (!value || !/^#[0-9a-f]{6}$/i.test(value))
    throw new Error(`${path} has no opaque colour in ${mode} mode`)
  return value
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export const pairRatio = (pair: ContrastPair, mode: Mode) =>
  contrastRatio(colorOf(pair.fg, mode), colorOf(pair.bg, mode))
