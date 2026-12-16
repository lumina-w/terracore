import type { ButtonHTMLAttributes, Ref } from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Icon, type IconGlyph } from '#ui/atoms/icon'
import { Spinner } from '#ui/atoms/spinner'
import { cn } from '#ui/lib/cn'
import {
  disabledFill,
  disabledState,
  focusRing,
  forcedColorsBorder,
  interactiveMotion,
} from '#ui/lib/styles'

// The variants with a fill or a surface take the disabled surface; ghost and tertiary
// stay transparent and only lose their text colour.
const filled = [disabledFill, 'aria-disabled:bg-surface-disabled aria-disabled:shadow-none']

const buttonVariants = cva(
  [
    'inline-flex cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap',
    'not-disabled:active:scale-97 aria-disabled:pointer-events-none',
    // A link styled as a button cannot be disabled, so aria-disabled repeats the look.
    'aria-disabled:text-fg-disabled aria-disabled:border-border-disabled',
    interactiveMotion,
    focusRing,
    disabledState,
    // A filled or ghost button is only a fill: its edge would vanish.
    forcedColorsBorder,
  ],
  {
    variants: {
      variant: {
        primary: [filled, 'bg-action text-fg-on-action not-disabled:hover:bg-action-hover'],
        secondary: [filled, 'bg-accent text-fg-on-accent not-disabled:hover:bg-accent-hover'],
        tertiary:
          'bg-transparent text-fg-accent not-disabled:hover:bg-accent-subtle not-disabled:hover:text-fg-accent-hover',
        outline: [
          filled,
          'border border-border bg-surface text-fg not-disabled:hover:bg-surface-muted',
        ],
        'outline-primary': [
          filled,
          'border border-action bg-surface text-action not-disabled:hover:bg-action-subtle',
        ],
        ghost: 'bg-transparent text-fg not-disabled:hover:bg-surface-muted',
        danger: [
          filled,
          'border border-danger bg-surface text-fg-danger not-disabled:hover:bg-danger-subtle',
        ],
        'danger-solid': [
          filled,
          'bg-danger-action text-fg-on-danger not-disabled:hover:bg-danger-action-hover',
        ],
      },
      size: {
        sm: 'h-control-sm rounded-control-sm px-3 text-action-sm',
        md: 'h-control-md rounded-control px-4 text-action-md',
        lg: 'h-control-lg rounded-control px-5 text-action-lg',
        fab: 'h-control-xl rounded-card px-5 text-action-lg shadow-overlay',
      },
      fullWidth: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Icon before the label, imported from lucide-react. */
  iconLeft?: IconGlyph
  /** Icon after the label. */
  iconRight?: IconGlyph
  /** Disables the button and swaps the left icon for a spinner; the label stays. */
  loading?: boolean
  /** Renders its only child (a link of the product's router) with the button's look. */
  asChild?: boolean
  ref?: Ref<HTMLButtonElement>
}

/** Starts an action. One variant per weight of action, one size per density. */
export function Button({
  variant,
  size,
  fullWidth,
  iconLeft,
  iconRight,
  loading = false,
  asChild = false,
  disabled,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  const iconSize = size === 'sm' ? 'sm' : 'md'
  const classes = cn(buttonVariants({ variant, size, fullWidth }), className)
  const left = loading ? (
    <Spinner size={iconSize} />
  ) : (
    iconLeft && <Icon icon={iconLeft} size={iconSize} />
  )
  const right = !loading && iconRight && <Icon icon={iconRight} size={iconSize} />

  if (asChild) {
    return (
      <Slot className={classes} aria-disabled={disabled || loading || undefined} {...rest}>
        {left}
        <Slottable>{children}</Slottable>
        {right}
      </Slot>
    )
  }
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
      className={classes}
    >
      {left}
      {children}
      {right}
    </button>
  )
}
