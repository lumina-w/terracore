import type { HTMLAttributes, Ref } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Icon, type IconGlyph } from '#ui/atoms/icon'
import { cn } from '#ui/lib/cn'

const typeIconChipVariants = cva('inline-flex shrink-0 items-center justify-center rounded-tile', {
  variants: {
    tone: {
      action: 'bg-action-subtle text-action',
      accent: 'bg-accent-subtle text-fg-accent',
      success: 'bg-success-subtle text-fg-success',
      warning: 'bg-warning-subtle text-fg-warning',
      danger: 'bg-danger-subtle text-fg-danger',
      info: 'bg-info-subtle text-fg-info',
      pending: 'bg-pending-subtle text-fg-pending',
      idle: 'bg-idle-subtle text-fg-idle',
    },
    size: {
      sm: 'size-control-sm',
      md: 'size-control-icon',
      lg: 'size-control-md',
      xl: 'size-control-lg',
    },
  },
  defaultVariants: { tone: 'action', size: 'md' },
})

const glyphSizes = { sm: 'md', md: 'lg', lg: 'lg', xl: 'xl' } as const

export interface TypeIconChipProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, 'aria-label'>,
    VariantProps<typeof typeIconChipVariants> {
  /** The type's icon, imported from lucide-react. */
  icon: IconGlyph
  /** The type's name ("Bovino", "Cereales"), announced in place of the icon. */
  label: string
  ref?: Ref<HTMLSpanElement>
}

/** The tile that names a type (of animal, crop, supply, tool) with its icon and colour. */
export function TypeIconChip({
  icon,
  label,
  tone,
  size = 'md',
  className,
  ...rest
}: TypeIconChipProps) {
  return (
    <span
      role="img"
      aria-label={label}
      {...rest}
      className={cn(typeIconChipVariants({ tone, size }), className)}
    >
      <Icon icon={icon} size={glyphSizes[size ?? 'md']} />
    </span>
  )
}
