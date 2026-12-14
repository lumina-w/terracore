import { tokens, type TokenPath } from '#ui/tokens/tokens'

export type Mode = 'light' | 'dark'

export interface ContrastPair {
  fg: TokenPath
  bg: TokenPath
  /** WCAG 2.2 AA: 4.5 for text, 3 for large text, non-text UI and focus indicators. */
  min: 4.5 | 3
  use: string
}

const SURFACES = ['color.bg', 'color.surface', 'color.surface-muted'] as const
const TINTS = ['color.action-subtle', 'color.accent-subtle'] as const
const STATES = ['success', 'warning', 'danger', 'info', 'pending', 'idle'] as const

const pair = (fg: TokenPath, bg: TokenPath, min: 4.5 | 3, use: string): ContrastPair => ({
  fg,
  bg,
  min,
  use,
})

// Every text and background pair the semantic tier defines (section 4, rule 5),
// built from the roles rather than picked: each text role on each background it
// can sit on, each "on" colour on its fill, each state text on its soft fill, and
// every non-text colour (outline, focus ring, state tone) on every surface. The
// focus ring is drawn with an offset, so it always sits on a surface, never on the
// control it outlines.
export const contrastPairs: readonly ContrastPair[] = [
  ...(
    [
      'color.fg',
      'color.fg-muted',
      'color.fg-subtle',
      'color.action',
      'color.fg-accent',
      'color.fg-accent-hover',
      'color.fg-danger',
    ] as const
  ).flatMap((fg) =>
    [...SURFACES, ...TINTS].map((bg) =>
      pair(fg, bg, 4.5, `Text (${fg.slice(6)}) on ${bg.slice(6)}`),
    ),
  ),
  ...(['color.action', 'color.action-hover', 'color.action-active'] as const).map((bg) =>
    pair('color.fg-on-action', bg, 4.5, `Label on ${bg.slice(6)}`),
  ),
  ...(['color.accent', 'color.accent-hover'] as const).map((bg) =>
    pair('color.fg-on-accent', bg, 4.5, `Label on ${bg.slice(6)}`),
  ),
  ...(['color.danger-solid', 'color.danger-solid-hover'] as const).map((bg) =>
    pair('color.fg-on-danger', bg, 4.5, `Label on ${bg.slice(6)}`),
  ),
  pair('color.fg-inverse', 'color.surface-inverse', 4.5, 'Text on the inverse surface'),
  ...STATES.map((s) =>
    pair(
      `color.fg-${s}` as TokenPath,
      `color.${s}-subtle` as TokenPath,
      4.5,
      `${s} message or badge`,
    ),
  ),
  ...STATES.flatMap((s) =>
    SURFACES.map((bg) =>
      pair(`color.${s}` as TokenPath, bg, 3, `${s} icon or dot on ${bg.slice(6)}`),
    ),
  ),
  ...(['color.border-strong', 'color.focus'] as const).flatMap((fg) =>
    SURFACES.map((bg) => pair(fg, bg, 3, `${fg.slice(6)} on ${bg.slice(6)}`)),
  ),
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
