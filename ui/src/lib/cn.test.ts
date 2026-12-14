import { describe, expect, it } from 'vitest'
import { cn } from '#ui/lib/cn'
import { focusRing, focusRingInverse } from '#ui/lib/styles'

describe('cn', () => {
  it('keeps a text style and a text colour together', () => {
    expect(cn('text-action-sm text-action')).toBe('text-action-sm text-action')
  })

  it('lets the later token class of the same kind win', () => {
    expect(cn('bg-action text-fg', 'bg-surface')).toBe('text-fg bg-surface')
    expect(cn('rounded-control', 'rounded-round')).toBe('rounded-round')
    expect(cn('h-control-md', 'h-control-lg')).toBe('h-control-lg')
    expect(cn('text-action-xs', 'text-caption')).toBe('text-caption')
    expect(cn('duration-fast', 'duration-slow')).toBe('duration-slow')
    expect(cn('z-dropdown', 'z-modal')).toBe('z-modal')
  })

  it('swaps the focus ring for the inverse one on the inverse surface', () => {
    expect(cn(focusRing, focusRingInverse)).toBe(
      focusRing.replace('focus-visible:outline-focus', 'focus-visible:outline-focus-inverse'),
    )
  })
})
