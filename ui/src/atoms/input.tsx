import type { InputHTMLAttributes, Ref } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Icon, type IconGlyph } from '#ui/atoms/icon'
import { cn } from '#ui/lib/cn'
import { forcedColorsFocus, interactiveMotion } from '#ui/lib/styles'

const inputVariants = cva(
  [
    'w-full min-w-0 border border-border bg-surface text-body-sm text-fg placeholder:text-fg-subtle',
    'outline-none focus-visible:border-action focus-visible:ring-3 focus-visible:ring-focus/30',
    'aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/30',
    'disabled:cursor-not-allowed disabled:border-border-disabled disabled:bg-surface-disabled disabled:text-fg-disabled',
    'read-only:bg-surface-muted',
    interactiveMotion,
    forcedColorsFocus,
  ],
  {
    variants: {
      size: {
        sm: 'h-control-sm rounded-control-sm px-2.5',
        md: 'h-control-md rounded-control px-3',
        lg: 'h-control-lg rounded-control px-3.5',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, VariantProps<typeof inputVariants> {
  /** Icon inside the field, before the text. */
  iconLeft?: IconGlyph
  /** Icon inside the field, after the text. */
  iconRight?: IconGlyph
  /** Marks the value as wrong: red border and `aria-invalid`. Pair it with the error text's id in `aria-describedby`. */
  invalid?: boolean
  ref?: Ref<HTMLInputElement>
}

/** A one-line text field. Its name comes from a `Label` (`htmlFor`) or `aria-label`. */
export function Input({ size, iconLeft, iconRight, invalid, className, ...rest }: InputProps) {
  const field = (
    <input
      aria-invalid={invalid || undefined}
      {...rest}
      className={cn(
        inputVariants({ size }),
        iconLeft && 'pl-9',
        iconRight && 'pr-9',
        !iconLeft && !iconRight && className,
      )}
    />
  )
  if (!iconLeft && !iconRight) return field
  return (
    <span className={cn('relative flex w-full items-center', className)}>
      {iconLeft && (
        <Icon icon={iconLeft} className="pointer-events-none absolute left-3 text-fg-subtle" />
      )}
      {field}
      {iconRight && (
        <Icon icon={iconRight} className="pointer-events-none absolute right-3 text-fg-subtle" />
      )}
    </span>
  )
}
