import { useState, type ButtonHTMLAttributes, type MouseEvent, type Ref } from 'react'
import { cn } from '#ui/lib/cn'
import { disabledState, focusRing, interactiveMotion } from '#ui/lib/styles'

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Whether the chip is on (controlled). */
  pressed?: boolean
  /** Initial state when uncontrolled. */
  defaultPressed?: boolean
  /** Called with the new state when the chip is toggled. */
  onPressedChange?: (pressed: boolean) => void
  /** Number of records the chip stands for, shown in a counter after the text. */
  count?: number | string
  ref?: Ref<HTMLButtonElement>
}

/** A filter or view option the person turns on and off. */
export function Chip({
  pressed,
  defaultPressed = false,
  onPressedChange,
  count,
  onClick,
  type = 'button',
  className,
  children,
  ...rest
}: ChipProps) {
  const [inner, setInner] = useState(defaultPressed)
  const on = pressed ?? inner

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (pressed === undefined) setInner(!on)
    onPressedChange?.(!on)
  }

  return (
    <button
      type={type}
      aria-pressed={on}
      {...rest}
      onClick={handleClick}
      className={cn(
        'inline-flex min-h-control-sm cursor-pointer items-center gap-2 whitespace-normal rounded-pill border py-1 text-left text-label',
        count === undefined ? 'px-3' : 'pl-3 pr-1.5',
        on
          ? 'border-action bg-action text-fg-on-action'
          : 'border-border bg-surface text-fg hover:bg-surface-muted',
        interactiveMotion,
        focusRing,
        disabledState,
        className,
      )}
    >
      {children}
      {count !== undefined && (
        <span
          className={cn(
            'inline-flex h-5 min-w-5 items-center justify-center rounded-pill px-1.5 text-count tabular-nums',
            on ? 'bg-fg-on-action/20 text-fg-on-action' : 'bg-surface-muted text-fg-muted',
          )}
        >
          {count}
        </span>
      )}
    </button>
  )
}
