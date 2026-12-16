import type { HTMLAttributes, Ref } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Icon, type IconGlyph } from '#ui/atoms/icon'
import { cn } from '#ui/lib/cn'
import { forcedColorsBorder } from '#ui/lib/styles'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-round border py-0.75 pr-2.5 text-action-xs',
  {
    variants: {
      tone: {
        success: 'border-success/40 bg-success-subtle text-fg-success',
        warning: 'border-warning/40 bg-warning-subtle text-fg-warning',
        danger: 'border-danger/40 bg-danger-subtle text-fg-danger',
        info: 'border-info/40 bg-info-subtle text-fg-info',
        pending: 'border-pending/40 bg-pending-subtle text-fg-pending',
        neutral: 'border-border bg-surface-muted text-fg-muted',
        brand: 'border-action/20 bg-action-subtle text-action',
      },
      // The dot or icon sits closer to the edge than the text does.
      lead: { true: 'pl-2', false: 'pl-2.5' },
    },
    defaultVariants: { tone: 'neutral', lead: true },
  },
)

const dots: Record<NonNullable<BadgeProps['tone']>, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
  pending: 'bg-pending',
  neutral: 'bg-border-strong',
  brand: 'bg-action',
}

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, Omit<VariantProps<typeof badgeVariants>, 'lead'> {
  /** Shows the tone's dot before the text. Default `true`; ignored when there is an icon. */
  dot?: boolean
  /** Icon before the text instead of the dot, imported from lucide-react. */
  icon?: IconGlyph
  ref?: Ref<HTMLSpanElement>
}

/** A short status in a table cell, a card or next to a title: "Activo", "En revisión". */
export function Badge({
  tone = 'neutral',
  dot = true,
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  const lead = Boolean(icon) || dot
  return (
    <span {...rest} className={cn(badgeVariants({ tone, lead }), className)}>
      {icon ? (
        <Icon icon={icon} size="sm" />
      ) : (
        dot && (
          <span
            aria-hidden
            className={cn(
              'size-1.5 shrink-0 rounded-round',
              forcedColorsBorder,
              dots[tone ?? 'neutral'],
            )}
          />
        )
      )}
      {children}
    </span>
  )
}
