import type { HTMLAttributes, Ref } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '#ui/lib/cn'
import { forcedColorsBorder } from '#ui/lib/styles'

const swatchVariants = cva(['inline-block shrink-0', forcedColorsBorder], {
  variants: {
    shape: { square: 'size-2.5 rounded-mark', dot: 'size-2 rounded-round' },
    tone: {
      action: 'bg-action',
      accent: 'bg-accent',
      success: 'bg-success',
      warning: 'bg-warning',
      danger: 'bg-danger',
      info: 'bg-info',
      pending: 'bg-pending',
      idle: 'bg-idle',
      neutral: 'bg-border-strong',
    },
  },
  defaultVariants: { shape: 'square', tone: 'action' },
})

export interface SwatchProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof swatchVariants> {
  ref?: Ref<HTMLSpanElement>
}

/**
 * The colour key of a chart series or a legend entry. Decorative: the text next to it
 * names the series.
 */
export function Swatch({ shape, tone, className, ...rest }: SwatchProps) {
  return <span aria-hidden {...rest} className={cn(swatchVariants({ shape, tone }), className)} />
}
