import type { HTMLAttributes, Ref } from 'react'
import { cn } from '#ui/lib/cn'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Shape of the block: `text` for a line, `block` for an image or card, `circle` for a photo. */
  shape?: 'text' | 'block' | 'circle'
  ref?: Ref<HTMLDivElement>
}

const shapes = {
  text: 'h-4 w-full rounded-control-sm',
  block: 'h-24 w-full rounded-card',
  circle: 'size-10 rounded-round',
}

/**
 * A grey block that holds the place of content still loading. Decorative: the region
 * that loads carries `aria-busy`. Size it with `className` (`w-1/2`, `h-6`).
 */
export function Skeleton({ shape = 'text', className, ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden
      {...rest}
      className={cn('bg-surface-muted motion-safe:animate-pulse', shapes[shape], className)}
    />
  )
}
