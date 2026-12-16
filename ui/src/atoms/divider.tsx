import type { HTMLAttributes, Ref } from 'react'
import { cn } from '#ui/lib/cn'

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  /** Text in the middle of the line ("o", "Datos de pago"). Without it the divider is a plain rule. */
  label?: string
  ref?: Ref<HTMLDivElement>
}

/** A horizontal line that separates two groups of content. */
export function Divider({ label, className, ...rest }: DividerProps) {
  if (!label)
    return <div role="separator" {...rest} className={cn('border-t border-border', className)} />
  return (
    <div
      role="separator"
      aria-label={label}
      {...rest}
      className={cn('flex items-center gap-3', className)}
    >
      <span aria-hidden className="flex-1 border-t border-border" />
      <span aria-hidden className="text-divider-label uppercase text-fg-subtle">
        {label}
      </span>
      <span aria-hidden className="flex-1 border-t border-border" />
    </div>
  )
}
