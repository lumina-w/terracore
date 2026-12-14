// Documentation blocks for the Foundations pages (React Design System Standard,
// section 6.1). Every swatch, specimen and value comes from the generated token
// records, never from a copy. Not part of the package exports.
import type { CSSProperties, ReactNode } from 'react'
import { contrastPairs, pairRatio } from '#ui/tokens/contrast'
import { tokens, type TokenRecord } from '#ui/tokens/tokens'

const byPrefix = (prefix: string, tier?: TokenRecord['tier']) =>
  tokens.filter((t) => t.path.startsWith(prefix) && (!tier || t.tier === tier))

const cell: CSSProperties = {
  padding: '8px 12px',
  borderBottom: '1px solid var(--terracore-color-border)',
  verticalAlign: 'middle',
  textAlign: 'left',
}
const code: CSSProperties = { fontFamily: 'var(--terracore-font-role-code)', fontSize: 12 }
const muted: CSSProperties = { color: 'var(--terracore-color-fg-muted)', fontSize: 13 }

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <table
      style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontFamily: 'var(--terracore-font-role-body)',
        color: 'var(--terracore-color-fg)',
        background: 'var(--terracore-color-surface)',
      }}
    >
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
  )
}

const short = (path: string) => path.split('.').slice(1).join('.')

function Name({ token }: { token: TokenRecord }) {
  return (
    <td style={cell}>
      <div style={{ fontWeight: 600 }}>{short(token.path)}</div>
      <div style={code}>{token.cssVar}</div>
    </td>
  )
}

function Values({ token }: { token: TokenRecord }) {
  return (
    <td style={{ ...cell, ...code }}>
      {token.alias ? `{${token.alias}}` : token.value}
      {token.darkAlias ? <div style={muted}>dark: {`{${token.darkAlias}}`}</div> : null}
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
        border: '1px solid var(--terracore-color-border)',
      }}
    />
  )
}

/** Semantic colour roles, drawn with their CSS variable so the theme toolbar switches them. */
export function ColorRoles() {
  return (
    <Table head={['', 'Role', 'Points to', 'Use']}>
      {byPrefix('color.').map((t) => (
        <tr key={t.path}>
          <td style={cell}>
            <Swatch color={`var(${t.cssVar})`} />
          </td>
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
    <div style={{ display: 'grid', gap: 16, fontFamily: 'var(--terracore-font-role-body)' }}>
      {families.map((family) => (
        <div key={family}>
          <div style={{ fontWeight: 600, color: 'var(--terracore-color-fg)', marginBottom: 6 }}>
            {family}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {byPrefix(`palette.${family}.`).map((t) => (
              <div key={t.path} style={{ width: 72 }}>
                <Swatch color={t.value ?? ''} size={72} />
                <div style={{ ...code, color: 'var(--terracore-color-fg)' }}>
                  {t.path.split('.')[2]}
                </div>
                <div style={{ ...code, ...muted }}>{t.value}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Every contrast pair the tests check, with its ratio in both modes. */
export function ContrastPairs() {
  const ratio = (r: number, min: number) => (
    <span
      style={{
        color: r >= min ? 'var(--terracore-color-fg-success)' : 'var(--terracore-color-fg-danger)',
      }}
    >
      {r.toFixed(2)}:1
    </span>
  )
  return (
    <Table head={['Pair', 'Use', 'Minimum', 'Light', 'Dark']}>
      {contrastPairs.map((p) => (
        <tr key={`${p.fg}-${p.bg}`}>
          <td style={{ ...cell, ...code }}>
            {short(p.fg)} on {short(p.bg)}
          </td>
          <td style={{ ...cell, ...muted }}>{p.use}</td>
          <td style={{ ...cell, ...code }}>{p.min}:1</td>
          <td style={{ ...cell, ...code }}>{ratio(pairRatio(p, 'light'), p.min)}</td>
          <td style={{ ...cell, ...code }}>{ratio(pairRatio(p, 'dark'), p.min)}</td>
        </tr>
      ))}
    </Table>
  )
}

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
                textTransform: t.path === 'text.overline' ? 'uppercase' : undefined,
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

/** Spacing scale as bars of the real width. */
export function SpaceScale({ tier }: { tier: TokenRecord['tier'] }) {
  return (
    <Table head={['Token', 'Value', 'Size']}>
      {byPrefix('space.', tier).map((t) => (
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

/** Shadow tokens on a card. */
export function ShadowScale() {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 24,
        padding: 16,
        background: 'var(--terracore-color-bg)',
      }}
    >
      {byPrefix('shadow.').map((t) => (
        <div
          key={t.path}
          style={{
            width: 160,
            padding: 16,
            borderRadius: 14,
            background: 'var(--terracore-color-surface)',
            boxShadow: `var(${t.cssVar})`,
            fontFamily: 'var(--terracore-font-role-body)',
            color: 'var(--terracore-color-fg)',
          }}
        >
          <div style={{ fontWeight: 600 }}>{short(t.path)}</div>
          <div style={code}>{t.alias ? `{${t.alias}}` : t.cssVar}</div>
          {t.description ? <div style={muted}>{t.description}</div> : null}
        </div>
      ))}
    </div>
  )
}

/** Duration and easing pairs, each animating a dot on hover or focus. */
export function MotionScale() {
  const durations = byPrefix('motion.duration.')
  const easings = byPrefix('motion.easing.')
  return (
    <Table head={['Token', 'Value', 'Use', 'Try it']}>
      {[...durations, ...easings].map((t) => {
        const duration = t.path.includes('duration')
          ? `var(${t.cssVar})`
          : 'var(--terracore-motion-duration-slow)'
        const easing = t.path.includes('easing')
          ? `var(${t.cssVar})`
          : 'var(--terracore-motion-easing-standard)'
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
                  border: '1px solid var(--terracore-color-border)',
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
                    transitionDuration: duration,
                    transitionTimingFunction: easing,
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
