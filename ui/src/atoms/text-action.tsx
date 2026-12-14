import type { ButtonHTMLAttributes, Ref } from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Icon, type IconGlyph } from '#ui/atoms/icon'
import { cn } from '#ui/lib/cn'
import { focusRing, focusRingInverse, interactiveMotion } from '#ui/lib/styles'

const textActionVariants = cva(
  [
    'inline-flex cursor-pointer items-center rounded-control-sm',
    'disabled:cursor-wait disabled:text-fg-disabled',
    interactiveMotion,
    focusRing,
  ],
  {
    variants: {
      tone: {
        accent: 'text-fg-accent not-disabled:hover:text-fg-accent-hover',
        inverse: ['text-fg-inverse/70 not-disabled:hover:text-fg-inverse', focusRingInverse],
      },
      size: { xs: 'gap-1', sm: 'gap-1.5' },
    },
    // The accent tone is the action's weight; the inverse tone sits on a dark panel as plain text.
    compoundVariants: [
      { tone: 'accent', size: 'xs', className: 'text-action-xs' },
      { tone: 'accent', size: 'sm', className: 'text-action-sm' },
      { tone: 'inverse', size: 'xs', className: 'text-caption' },
      { tone: 'inverse', size: 'sm', className: 'text-label' },
    ],
    defaultVariants: { tone: 'accent', size: 'sm' },
  },
)

export interface TextActionProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof textActionVariants> {
  /** Icon before the text, imported from lucide-react. */
  icon?: IconGlyph
  /** Renders its only child (a link) with the text action's look. */
  asChild?: boolean
  ref?: Ref<HTMLButtonElement>
}

/** A low-weight action written as text: "¿Olvidaste tu contraseña?", "Ver todas". */
export function TextAction({
  tone,
  size,
  icon,
  asChild = false,
  type = 'button',
  className,
  children,
  ...rest
}: TextActionProps) {
  const classes = cn(textActionVariants({ tone, size }), className)
  const glyph = icon && <Icon icon={icon} size={size === 'xs' ? 'xs' : 'sm'} />
  if (asChild) {
    return (
      <Slot {...rest} className={classes}>
        {glyph}
        <Slottable>{children}</Slottable>
      </Slot>
    )
  }
  return (
    <button type={type} {...rest} className={classes}>
      {glyph}
      {children}
    </button>
  )
}
