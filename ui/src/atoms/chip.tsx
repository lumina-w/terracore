import { useState, type ButtonHTMLAttributes, type MouseEvent, type Ref } from 'react'
import { cn } from '#ui/lib/cn'
import { disabledFill, disabledState, focusRing, interactiveMotion } from '#ui/lib/styles'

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
        'group inline-flex min-h-control-sm cursor-pointer items-center gap-2 whitespace-normal rounded-round border py-1 text-left text-label',
        count === undefined ? 'px-3' : 'pl-3 pr-1.5',
        // In forced colours the fill is gone, so a chip that is on shows a double border;
        // the padding gives way to it so the chip keeps its size.
        on &&
          (count === undefined
            ? 'forced-colors:border-2 forced-colors:px-2.75 forced-colors:py-0.75'
            : 'forced-colors:border-2 forced-colors:py-0.75 forced-colors:pl-2.75 forced-colors:pr-1.25'),
        on
          ? 'border-action bg-action text-fg-on-action'
          : 'border-border bg-surface text-fg not-disabled:hover:bg-surface-muted',
        interactiveMotion,
        focusRing,
        disabledState,
        disabledFill,
        // A chip that is on keeps a fill while disabled, so its state still shows.
        on && 'disabled:border-fg-disabled disabled:bg-fg-disabled disabled:text-surface',
        className,
      )}
    >
      {children}
      {count !== undefined && (
        <span
          className={cn(
            'inline-flex h-5 min-w-5 items-center justify-center rounded-round px-1.5 text-count tabular-nums',
            on
              ? 'bg-fg-on-action/20 text-fg-on-action group-disabled:bg-surface/20 group-disabled:text-surface'
              : 'bg-surface-muted text-fg-muted group-disabled:text-fg-disabled',
          )}
        >
          {count}
        </span>
      )}
    </button>
  )
}
