import type { ButtonHTMLAttributes, Ref } from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Icon, type IconGlyph } from '#ui/atoms/icon'
import { cn } from '#ui/lib/cn'
import {
  disabledFill,
  disabledState,
  focusRing,
  focusRingInverse,
  forcedColorsBorder,
  interactiveMotion,
} from '#ui/lib/styles'

const iconButtonVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center not-disabled:active:scale-97',
    interactiveMotion,
    focusRing,
    disabledState,
    forcedColorsBorder,
  ],
  {
    variants: {
      variant: {
        ghost:
          'bg-transparent text-fg-muted not-disabled:hover:bg-surface-muted not-disabled:hover:text-fg',
        subtle: ['bg-surface-muted text-fg not-disabled:hover:bg-action-subtle', disabledFill],
        outline: [
          'border border-border bg-surface text-fg not-disabled:hover:bg-surface-muted',
          disabledFill,
        ],
        inverse: [
          'bg-transparent text-fg-inverse not-disabled:hover:bg-fg-inverse/10',
          focusRingInverse,
        ],
        accent:
          'bg-transparent text-fg-accent not-disabled:hover:bg-accent-subtle not-disabled:hover:text-fg-accent-hover',
        danger: 'bg-transparent text-fg-danger not-disabled:hover:bg-danger-subtle',
      },
      size: {
        sm: 'size-control-sm rounded-control-sm',
        md: 'size-control-icon rounded-control',
        lg: 'size-control-md rounded-control',
      },
    },
    defaultVariants: { variant: 'ghost', size: 'md' },
  },
)

export interface IconButtonProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'>,
    VariantProps<typeof iconButtonVariants> {
  /** The icon, imported from lucide-react. */
  icon: IconGlyph
  /** Accessible name: what the button does ("Notificaciones", "Eliminar"). Required, the icon has no text. */
  label: string
  /** Renders its only child (a link) with the icon button's look. */
  asChild?: boolean
  ref?: Ref<HTMLButtonElement>
}

/** An action shown as an icon alone, with its name for screen readers. */
export function IconButton({
  icon,
  label,
  variant,
  size,
  asChild = false,
  type = 'button',
  className,
  children,
  ...rest
}: IconButtonProps) {
  const classes = cn(iconButtonVariants({ variant, size }), className)
  const glyph = <Icon icon={icon} size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md'} />
  if (asChild) {
    return (
      <Slot aria-label={label} {...rest} className={classes}>
        {glyph}
        <Slottable>{children}</Slottable>
      </Slot>
    )
  }
  return (
    <button type={type} aria-label={label} {...rest} className={classes}>
      {glyph}
      {children}
    </button>
  )
}
