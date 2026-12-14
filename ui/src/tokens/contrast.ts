import { tokens, type TokenPath } from '#ui/tokens/tokens'

export type Mode = 'light' | 'dark'

export interface ContrastPair {
  fg: TokenPath
  bg: TokenPath
  /** WCAG 2.2 AA: 4.5 for text, 3 for large text, non-text UI and focus indicators. */
  min: 4.5 | 3
  use: string
}

// Every text and background pair the semantic tier defines (section 4, rule 5).
export const contrastPairs: readonly ContrastPair[] = [
  { fg: 'color.fg', bg: 'color.bg', min: 4.5, use: 'Body text on the page' },
  { fg: 'color.fg', bg: 'color.surface', min: 4.5, use: 'Body text on a card' },
  { fg: 'color.fg', bg: 'color.surface-muted', min: 4.5, use: 'Body text in a quiet area' },
  { fg: 'color.fg-muted', bg: 'color.bg', min: 4.5, use: 'Secondary text on the page' },
  { fg: 'color.fg-muted', bg: 'color.surface', min: 4.5, use: 'Secondary text on a card' },
  {
    fg: 'color.fg-muted',
    bg: 'color.surface-muted',
    min: 4.5,
    use: 'Secondary text in a quiet area',
  },
  { fg: 'color.fg-subtle', bg: 'color.surface', min: 4.5, use: 'Placeholder in a field' },
  { fg: 'color.fg-inverse', bg: 'color.surface-inverse', min: 4.5, use: 'Navigation rail text' },
  { fg: 'color.action', bg: 'color.surface', min: 4.5, use: 'Link text on a card' },
  { fg: 'color.fg-on-action', bg: 'color.action', min: 4.5, use: 'Primary button label' },
  {
    fg: 'color.fg-on-action',
    bg: 'color.action-hover',
    min: 4.5,
    use: 'Primary button label, hover',
  },
  { fg: 'color.fg-on-accent', bg: 'color.accent', min: 4.5, use: 'Accent button label' },
  { fg: 'color.fg', bg: 'color.action-subtle', min: 4.5, use: 'Text on a selected row' },
  { fg: 'color.fg', bg: 'color.accent-subtle', min: 4.5, use: 'Text on an accent highlight' },
  { fg: 'color.fg-success', bg: 'color.success-subtle', min: 4.5, use: 'Success badge' },
  { fg: 'color.fg-warning', bg: 'color.warning-subtle', min: 4.5, use: 'Warning badge' },
  { fg: 'color.fg-danger', bg: 'color.danger-subtle', min: 4.5, use: 'Danger badge' },
  { fg: 'color.fg-info', bg: 'color.info-subtle', min: 4.5, use: 'Info badge' },
  { fg: 'color.fg-pending', bg: 'color.pending-subtle', min: 4.5, use: 'Pending badge' },
  { fg: 'color.fg-idle', bg: 'color.idle-subtle', min: 4.5, use: 'Idle badge' },
  { fg: 'color.border-strong', bg: 'color.surface', min: 3, use: 'Field outline' },
  { fg: 'color.focus', bg: 'color.surface', min: 3, use: 'Focus ring on a card' },
  { fg: 'color.focus', bg: 'color.bg', min: 3, use: 'Focus ring on the page' },
  { fg: 'color.success', bg: 'color.surface', min: 3, use: 'Success icon or dot' },
  { fg: 'color.warning', bg: 'color.surface', min: 3, use: 'Warning icon or dot' },
  { fg: 'color.danger', bg: 'color.surface', min: 3, use: 'Danger icon or dot' },
  { fg: 'color.info', bg: 'color.surface', min: 3, use: 'Info icon or dot' },
  { fg: 'color.pending', bg: 'color.surface', min: 3, use: 'Pending icon or dot' },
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
