import type { HTMLAttributes, Ref } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Icon, type IconSize } from '#ui/atoms/icon'
import { cn } from '#ui/lib/cn'

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Size from the `space.icon-*` tokens. Default `md`. */
  size?: IconSize
  /** What is loading, announced to screen readers. Leave it out when the control around it already says so (`aria-busy`). */
  label?: string
  ref?: Ref<HTMLSpanElement>
}

/** A turning circle that shows work in progress inside a control. */
export function Spinner({ size = 'md', label, className, ...rest }: SpinnerProps) {
  return (
    <span
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
      className={cn('inline-flex shrink-0', className)}
    >
      <Icon icon={LoaderCircle} size={size} className="animate-spin" />
    </span>
  )
}
