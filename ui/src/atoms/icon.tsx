import type { ComponentType, CSSProperties, Ref, SVGProps } from 'react'
import { cn } from '#ui/lib/cn'
import { iconStroke } from '#ui/tokens/tokens'

/** Any outline icon component: a lucide-react icon or one of the brand icons. */
export type IconGlyph = ComponentType<Omit<SVGProps<SVGSVGElement>, 'ref'>>

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const sizes: Record<IconSize, string> = {
  xs: 'size-icon-xs',
  sm: 'size-icon-sm',
  md: 'size-icon-md',
  lg: 'size-icon-lg',
  xl: 'size-icon-xl',
}

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  /** The icon to draw, imported from lucide-react (`import { Sprout } from 'lucide-react'`). */
  icon: IconGlyph
  /** Size from the `space.icon-*` tokens. Default `md` (16 px). */
  size?: IconSize
  /** Makes the icon informative: it is announced with this name. Without it the icon is decorative. */
  label?: string
  ref?: Ref<SVGSVGElement>
}

/** Draws an outline icon at a token size and stroke. Decorative unless it gets a `label`. */
export function Icon({ icon: Glyph, size = 'md', label, className, style, ...rest }: IconProps) {
  const stroke: CSSProperties = { strokeWidth: iconStroke, ...style }
  return (
    <Glyph
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      focusable="false"
      {...rest}
      className={cn('shrink-0', sizes[size], className)}
      style={stroke}
    />
  )
}
