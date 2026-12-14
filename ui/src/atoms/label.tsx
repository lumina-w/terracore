import type { LabelHTMLAttributes, Ref } from 'react'
import { cn } from '#ui/lib/cn'

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Default `md` (13 px); `sm` (12 px) for compact forms. */
  size?: 'sm' | 'md'
  /** Adds a red asterisk. The field itself still needs `required` or `aria-required`. */
  required?: boolean
  /** Text after the label for an optional field, such as "(opcional)". */
  optionalText?: string
  ref?: Ref<HTMLLabelElement>
}

/** The name of a form field, tied to it with `htmlFor`. */
export function Label({
  size = 'md',
  required,
  optionalText,
  className,
  children,
  ...rest
}: LabelProps) {
  return (
    <label
      {...rest}
      className={cn(
        'inline-flex items-baseline gap-1 text-fg',
        size === 'sm' ? 'text-field-label-sm' : 'text-field-label',
        className,
      )}
    >
      {children}
      {required && (
        <span aria-hidden className="text-fg-danger">
          *
        </span>
      )}
      {optionalText && <span className="font-normal text-fg-muted">{optionalText}</span>}
    </label>
  )
}
