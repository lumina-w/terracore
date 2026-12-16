import type { ComponentProps } from 'react'
import * as SwitchPrimitive from '@radix-ui/react-switch'
import { cn } from '#ui/lib/cn'
import { disabledState, focusRing, forcedColorsBorder, interactiveMotion } from '#ui/lib/styles'

export type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root>

/**
 * Turns a setting on or off at once, with no save button. Controlled with `checked`
 * and `onCheckedChange`, or uncontrolled with `defaultChecked`. Its name comes from a
 * `Label` (`htmlFor`) or `aria-label`.
 */
export function Switch({ className, ...rest }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      {...rest}
      className={cn(
        'inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-round p-0.5',
        'bg-border-strong data-[state=checked]:bg-action',
        interactiveMotion,
        focusRing,
        disabledState,
        'disabled:bg-border-disabled disabled:data-[state=checked]:bg-fg-disabled',
        // Track and thumb are fills: in forced colours both get an edge, and the padding
        // gives way to the border so the thumb still fits. On and off read by position.
        forcedColorsBorder,
        'forced-colors:p-0',
        className,
      )}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'block size-4 rounded-round bg-surface shadow-raised',
          'data-[state=checked]:translate-x-4',
          interactiveMotion,
          forcedColorsBorder,
        )}
      />
    </SwitchPrimitive.Root>
  )
}
