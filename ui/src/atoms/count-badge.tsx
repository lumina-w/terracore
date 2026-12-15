import type { HTMLAttributes, Ref } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '#ui/lib/cn'
import { forcedColorsBorder } from '#ui/lib/styles'

const countBadgeVariants = cva(
  [
    'inline-flex items-center justify-center rounded-round tabular-nums ring-2 ring-bg',
    forcedColorsBorder,
  ],
  {
    variants: {
      tone: {
        accent: 'bg-accent text-fg-on-accent',
        danger: 'bg-danger-action text-fg-on-danger',
      },
    },
    defaultVariants: { tone: 'accent' },
  },
)

export interface CountBadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof countBadgeVariants> {
  /** The number to show. Without it the badge is a dot that only says "there is something". */
  count?: number
  /** Above this number it shows `max+`. Default 99. */
  max?: number
  ref?: Ref<HTMLSpanElement>
}

/**
 * The counter on an icon button (unread notifications, rejected changes). It is hidden
 * from screen readers: the button's label carries the number.
 */
export function CountBadge({ count, max = 99, tone, className, ...rest }: CountBadgeProps) {
  const dot = count === undefined
  return (
    <span
      aria-hidden
      {...rest}
      className={cn(
        countBadgeVariants({ tone }),
        dot ? 'size-2' : 'h-4.5 min-w-4.5 px-1 text-count',
        className,
      )}
    >
      {dot ? null : count > max ? `${max}+` : count}
    </span>
  )
}
