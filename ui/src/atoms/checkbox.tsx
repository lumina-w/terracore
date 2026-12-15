import type { ComponentProps } from 'react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check, Minus } from 'lucide-react'
import { Icon } from '#ui/atoms/icon'
import { cn } from '#ui/lib/cn'
import { disabledFill, disabledState, focusRing, interactiveMotion } from '#ui/lib/styles'

export interface CheckboxProps extends ComponentProps<typeof CheckboxPrimitive.Root> {
  /** Default `md` (18 px); `sm` (16 px) inside dense lists and tables. */
  size?: 'sm' | 'md'
}

/**
 * A yes or no choice, or one of many in a list. Controlled with `checked` and
 * `onCheckedChange`, or uncontrolled with `defaultChecked`. Its name comes from a
 * `Label` (`htmlFor`) or `aria-label`.
 */
export function Checkbox({ size = 'md', className, ...rest }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      {...rest}
      className={cn(
        'peer inline-flex shrink-0 cursor-pointer items-center justify-center rounded-mark border border-border-strong bg-surface',
        'data-[state=checked]:border-action data-[state=checked]:bg-action data-[state=checked]:text-fg-on-action',
        'data-[state=indeterminate]:border-action data-[state=indeterminate]:bg-action data-[state=indeterminate]:text-fg-on-action',
        size === 'sm' ? 'size-4' : 'size-4.5',
        interactiveMotion,
        focusRing,
        disabledState,
        disabledFill,
        // Checked or mixed while disabled: a grey fill, so the state still shows.
        'disabled:data-[state=checked]:border-fg-disabled disabled:data-[state=checked]:bg-fg-disabled disabled:data-[state=checked]:text-surface',
        'disabled:data-[state=indeterminate]:border-fg-disabled disabled:data-[state=indeterminate]:bg-fg-disabled disabled:data-[state=indeterminate]:text-surface',
        className,
      )}
    >
      <CheckboxPrimitive.Indicator className="group flex items-center justify-center">
        <Icon
          icon={Check}
          size={size === 'sm' ? 'xs' : 'sm'}
          className="group-data-[state=indeterminate]:hidden"
        />
        <Icon
          icon={Minus}
          size={size === 'sm' ? 'xs' : 'sm'}
          className="hidden group-data-[state=indeterminate]:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
