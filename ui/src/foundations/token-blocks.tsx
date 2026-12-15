// Documentation blocks for the Foundations pages (React Design System Standard,
// section 6.1). Every swatch, specimen and value comes from the generated token
// records, never from a copy. Not part of the package exports.
//
// An MDX page renders no story, so the toolbar theme never reaches it and the OS
// colour scheme would decide the mode. Every block therefore fixes its own mode
// with data-theme, and the colour, contrast and shadow blocks show both.
import type { CSSProperties, ReactNode } from 'react'
import { Sprout } from 'lucide-react'
import { Icon, type IconSize } from '#ui/atoms/icon'
import { contrastPairs, pairRatio, type ContrastPair, type Mode } from '#ui/tokens/contrast'
import { iconSet, iconStroke, tokens, type TokenRecord } from '#ui/tokens/tokens'

const MODES = ['light', 'dark'] as const

const byPrefix = (prefix: string, tier?: TokenRecord['tier']) =>
  tokens.filter((t) => t.path.startsWith(prefix) && (!tier || t.tier === tier))

const varOf = (path: string) => `var(--terracore-${path.replaceAll('.', '-')})`
const short = (path: string) => path.split('.').slice(1).join('.')

const cell: CSSProperties = {
  padding: '8px 12px',
  borderBottom: '1px solid var(--terracore-color-border)',
  verticalAlign: 'middle',
  textAlign: 'left',
}
const code: CSSProperties = { fontFamily: 'var(--terracore-font-role-code)', fontSize: 12 }
const muted: CSSProperties = { color: 'var(--terracore-color-fg-muted)', fontSize: 13 }

/** Fixes the mode of everything inside, whatever the OS preference or the toolbar. */
function ModePanel({ mode, children }: { mode: Mode; children: ReactNode }) {
  return (
    <div
      data-theme={mode}
      style={{
        background: 'var(--terracore-color-bg)',
        color: 'var(--terracore-color-fg)',
        fontFamily: 'var(--terracore-font-role-body)',
        padding: 16,
        borderRadius: 14,
        border: '1px solid var(--terracore-color-border)',
        overflowX: 'auto',
      }}
    >
      {children}
    </div>
  )
}

/** The same content in light and in dark, side by side. */
function BothModes({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: 16,
      }}
    >
      {MODES.map((mode) => (
        <ModePanel key={mode} mode={mode}>
          <div style={{ fontWeight: 600, marginBottom: 12, textTransform: 'capitalize' }}>
            {mode}
          </div>
          {children}
        </ModePanel>
      ))}
    </div>
  )
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <ModePanel mode="light">
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" style={{ ...cell, ...muted, fontWeight: 600 }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </ModePanel>
  )
}

function Name({ token }: { token: TokenRecord }) {
  return (
    <td style={cell}>
      <div style={{ fontWeight: 600 }}>{short(token.path)}</div>
      <div style={code}>{token.cssVar}</div>
    </td>
  )
}

/** A rem value at the browser's default font size, as designers read it. */
const remToPx = (rem: string) => `= ${parseFloat(rem) * 16}px by default`

/** The token's value: what it points to and what that resolves to, in each mode. */
function Values({ token }: { token: TokenRecord }) {
  return (
    <td style={{ ...cell, ...code }}>
      {token.alias ? `{${token.alias}}` : token.value}
      {token.alias && token.value ? <div style={muted}>{token.value}</div> : null}
      {token.value?.endsWith('rem') ? <div style={muted}>{remToPx(token.value)}</div> : null}
      {token.darkAlias ? (
        <div style={muted}>
          dark: {`{${token.darkAlias}}`}
          {token.dark ? ` = ${token.dark}` : ''}
        </div>
      ) : null}
    </td>
  )
}

function Swatch({ color, size = 40 }: { color: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: 8,
        background: color,
        border: '1px solid var(--terracore-color-border-strong)',
      }}
    />
  )
}

/** A swatch resolved in a given mode, whatever the mode around it. */
function ModeSwatch({ mode, path }: { mode: Mode; path: string }) {
  return (
    <span data-theme={mode} style={{ display: 'inline-block', lineHeight: 0 }}>
      <Swatch color={varOf(path)} />
    </span>
  )
}

/** Semantic colour roles, each in light and in dark. */
export function ColorRoles() {
  return (
    <Table head={['Light', 'Dark', 'Role', 'Points to', 'Use']}>
      {byPrefix('color.').map((t) => (
        <tr key={t.path}>
          {MODES.map((mode) => (
            <td key={mode} style={cell}>
              <ModeSwatch mode={mode} path={t.path} />
            </td>
          ))}
          <Name token={t} />
          <Values token={t} />
          <td style={{ ...cell, ...muted }}>{t.description}</td>
        </tr>
      ))}
    </Table>
  )
}

/** The primitive palette, one row per hue. */
export function Palette() {
  const families = [...new Set(byPrefix('palette.').map((t) => t.path.split('.')[1]))]
  return (
    <ModePanel mode="light">
      <div style={{ display: 'grid', gap: 16 }}>
        {families.map((family) => (
          <div key={family}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>{family}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {byPrefix(`palette.${family}.`).map((t) => (
                <div key={t.path} style={{ width: 72 }}>
                  <Swatch color={t.value ?? ''} size={72} />
                  <div style={code}>{t.path.split('.')[2]}</div>
                  <div style={{ ...code, ...muted }}>{t.value}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ModePanel>
  )
}

/** The pair drawn for real: the text (or the icon dot) on its background, in one mode. */
function PairSpecimen({ pair, mode }: { pair: ContrastPair; mode: Mode }) {
  const text = pair.min === 4.5 || pair.fg.startsWith('color.fg-')
  return (
    <span
      data-theme={mode}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 10px',
        borderRadius: 8,
        whiteSpace: 'nowrap',
        background: varOf(pair.bg),
      }}
    >
      {!text ? (
        <span
          aria-hidden="true"
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            border: `2px solid ${varOf(pair.fg)}`,
            background: varOf(pair.fg),
          }}
        />
      ) : null}
      <span style={{ color: varOf(pair.fg), fontWeight: 600 }}>
        {text ? 'Aa Registro' : 'Icono'}
      </span>
    </span>
  )
}

function Ratio({ pair, mode }: { pair: ContrastPair; mode: Mode }) {
  const r = pairRatio(pair, mode)
  const ok = r >= pair.min
  const verdict = ok ? 'pass' : pair.informative ? 'under, exempt' : 'fail'
  const tone = ok ? 'fg-success' : pair.informative ? 'fg-muted' : 'fg-danger'
  return (
    <span style={{ ...code, fontWeight: 600, color: `var(--terracore-color-${tone})` }}>
      {r.toFixed(2)}:1 {verdict}
    </span>
  )
}

/**
 * Every contrast pair the tests check, plus the disabled pairs shown for reference:
 * the real specimen and its ratio, in both modes.
 */
export function ContrastPairs() {
  return (
    <Table head={['Pair', 'Use', 'Minimum', 'Light', '', 'Dark', '']}>
      {contrastPairs.map((p) => (
        <tr key={`${p.fg}-${p.bg}`}>
          <td style={{ ...cell, ...code }}>
            {short(p.fg)}
            <div style={muted}>on {short(p.bg)}</div>
          </td>
          <td style={{ ...cell, ...muted }}>{p.use}</td>
          <td style={{ ...cell, ...code }}>
            {p.min}:1{p.informative ? <div style={muted}>not enforced</div> : null}
          </td>
          {MODES.map((mode) => [
            <td key={`${mode}-s`} style={cell}>
              <PairSpecimen pair={p} mode={mode} />
            </td>,
            <td key={`${mode}-r`} style={cell}>
              <Ratio pair={p} mode={mode} />
            </td>,
          ])}
        </tr>
      ))}
    </Table>
  )
}

// DTCG typography has no text-transform: these roles are set in capitals by the
// component that uses them (the overline and the divider label).
const UPPERCASE = new Set(['text.overline', 'text.divider-label'])

/** Text styles: a specimen per role, set with its own variables. */
export function TextRoles({ sample }: { sample: string }) {
  return (
    <Table head={['Role', 'Specimen', 'Use']}>
      {byPrefix('text.').map((t) => {
        const v = (part: string) => `var(${t.cssVar}-${part})`
        return (
          <tr key={t.path}>
            <Name token={t} />
            <td
              style={{
                ...cell,
                fontFamily: v('font-family'),
                fontSize: v('font-size'),
                fontWeight: v('font-weight'),
                lineHeight: v('line-height'),
                letterSpacing: v('letter-spacing'),
                textTransform: UPPERCASE.has(t.path) ? 'uppercase' : undefined,
              }}
            >
              {sample}
            </td>
            <td style={{ ...cell, ...muted }}>{t.description}</td>
          </tr>
        )
      })}
    </Table>
  )
}

/** A plain table of tokens under a prefix: name, value and use. */
export function TokenTable({ prefix, tier }: { prefix: string; tier?: TokenRecord['tier'] }) {
  return (
    <Table head={['Token', 'Value', 'Use']}>
      {byPrefix(prefix, tier).map((t) => (
        <tr key={t.path}>
          <Name token={t} />
          <Values token={t} />
          <td style={{ ...cell, ...muted }}>{t.description}</td>
        </tr>
      ))}
    </Table>
  )
}

/** Spacing scale as bars of the real width; `omit` leaves out a group shown elsewhere. */
export function SpaceScale({ tier, omit }: { tier: TokenRecord['tier']; omit?: string }) {
  return (
    <Table head={['Token', 'Value', 'Size']}>
      {byPrefix('space.', tier)
        .filter((t) => !omit || !t.path.startsWith(omit))
        // Numeric keys come first in a JavaScript object whatever the file order, so a
        // step such as `3-5` would land after `16`: the scale is sorted by its value.
        .sort((a, b) =>
          tier === 'primitive' ? parseFloat(a.value ?? '') - parseFloat(b.value ?? '') : 0,
        )
        .map((t) => (
          <tr key={t.path}>
            <Name token={t} />
            <Values token={t} />
            <td style={cell}>
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-block',
                  height: 16,
                  width: `var(${t.cssVar})`,
                  background: 'var(--terracore-color-action)',
                  borderRadius: 2,
                }}
              />
            </td>
          </tr>
        ))}
    </Table>
  )
}

/** The icon sizes (`space.icon-*`) drawn with the `Icon` atom, and the set and stroke. */
export function IconScale() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Table head={['Token', 'Value', 'Icon', 'Use']}>
        {byPrefix('space.icon-').map((t) => (
          <tr key={t.path}>
            <Name token={t} />
            <Values token={t} />
            <td style={cell}>
              <Icon icon={Sprout} size={t.path.split('icon-')[1] as IconSize} />
            </td>
            <td style={{ ...cell, ...muted }}>{t.description}</td>
          </tr>
        ))}
      </Table>
      <Table head={['Property', 'Value']}>
        <tr>
          <td style={cell}>Set</td>
          <td style={{ ...cell, ...code }}>{iconSet}</td>
        </tr>
        <tr>
          <td style={cell}>Stroke width</td>
          <td style={{ ...cell, ...code }}>{iconStroke}</td>
        </tr>
      </Table>
    </div>
  )
}

/** The brand colours: the roles that carry the green and the amber, in both modes. */
export function BrandColors() {
  return (
    <Table head={['Light', 'Dark', 'Role', 'Points to', 'Use']}>
      {(['color.action', 'color.accent'] as const).map((path) => {
        const t = tokens.find((x) => x.path === path)
        if (!t) throw new Error(`${path} is missing from the tokens`)
        return (
          <tr key={path}>
            {MODES.map((mode) => (
              <td key={mode} style={cell}>
                <ModeSwatch mode={mode} path={path} />
              </td>
            ))}
            <Name token={t} />
            <Values token={t} />
            <td style={{ ...cell, ...muted }}>{t.description}</td>
          </tr>
        )
      })}
    </Table>
  )
}

/** Radius tokens on a sample box. */
export function RadiusScale() {
  return (
    <Table head={['Token', 'Value', 'Shape']}>
      {byPrefix('radius.').map((t) => (
        <tr key={t.path}>
          <Name token={t} />
          <Values token={t} />
          <td style={cell}>
            <span
              aria-hidden="true"
              style={{
                display: 'inline-block',
                width: 64,
                height: 40,
                borderRadius: `var(${t.cssVar})`,
                border: '2px solid var(--terracore-color-action)',
                background: 'var(--terracore-color-action-subtle)',
              }}
            />
          </td>
        </tr>
      ))}
    </Table>
  )
}

/** Shadow tokens on a card, in both modes. */
export function ShadowScale() {
  return (
    <BothModes>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
        {byPrefix('shadow.').map((t) => (
          <div
            key={t.path}
            style={{
              width: 140,
              padding: 12,
              borderRadius: 14,
              background: 'var(--terracore-color-surface)',
              boxShadow: `var(${t.cssVar})`,
            }}
          >
            <div style={{ fontWeight: 600 }}>{short(t.path)}</div>
            <div style={code}>{t.alias ? `{${t.alias}}` : t.cssVar}</div>
            {t.description ? <div style={muted}>{t.description}</div> : null}
          </div>
        ))}
      </div>
    </BothModes>
  )
}

/** Duration and easing tokens, each animating a dot on hover or focus. */
export function MotionScale() {
  return (
    <Table head={['Token', 'Value', 'Use', 'Try it']}>
      {[...byPrefix('motion.duration.'), ...byPrefix('motion.easing.')].map((t) => {
        const isDuration = t.path.includes('duration')
        return (
          <tr key={t.path}>
            <Name token={t} />
            <Values token={t} />
            <td style={{ ...cell, ...muted }}>{t.description}</td>
            <td style={cell}>
              <button
                type="button"
                className="group"
                aria-label={`Play ${short(t.path)}`}
                style={{
                  width: 160,
                  height: 24,
                  border: '1px solid var(--terracore-color-border-strong)',
                  borderRadius: 12,
                  background: 'var(--terracore-color-surface-muted)',
                  position: 'relative',
                  cursor: 'pointer',
                }}
              >
                <span
                  aria-hidden="true"
                  className="block size-4 rounded-full group-hover:translate-x-[136px] group-focus-visible:translate-x-[136px]"
                  style={{
                    position: 'absolute',
                    top: 3,
                    left: 3,
                    background: 'var(--terracore-color-action)',
                    transitionProperty: 'translate',
                    transitionDuration: isDuration
                      ? `var(${t.cssVar})`
                      : 'var(--terracore-motion-duration-slow)',
                    transitionTimingFunction: isDuration
                      ? 'var(--terracore-motion-easing-standard)'
                      : `var(${t.cssVar})`,
                  }}
                />
              </button>
            </td>
          </tr>
        )
      })}
    </Table>
  )
}
