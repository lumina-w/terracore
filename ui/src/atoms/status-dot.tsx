import type { HTMLAttributes, Ref } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '#ui/lib/cn'
import { forcedColorsBorder } from '#ui/lib/styles'

const statusDotVariants = cva(['inline-block shrink-0 rounded-round', forcedColorsBorder], {
  variants: {
    tone: {
      pending: 'bg-pending',
      accent: 'bg-accent',
      success: 'bg-success',
      warning: 'bg-warning',
      danger: 'bg-danger',
      info: 'bg-info',
      idle: 'bg-idle',
    },
    size: { sm: 'size-1.5', md: 'size-2' },
  },
  defaultVariants: { tone: 'pending', size: 'md' },
})

export interface StatusDotProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, 'aria-label'>,
    VariantProps<typeof statusDotVariants> {
  /** What the dot means ("Pendiente de sincronizar"). Without it the dot is decorative. */
  label?: string
  ref?: Ref<HTMLSpanElement>
}

/** A small coloured dot that marks a record's state next to its name. */
export function StatusDot({ tone, size, label, className, ...rest }: StatusDotProps) {
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      title={label}
      {...rest}
      className={cn(statusDotVariants({ tone, size }), className)}
    />
  )
}
