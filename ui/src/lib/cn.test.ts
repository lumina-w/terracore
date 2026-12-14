import { describe, expect, it } from 'vitest'
import { cn } from '#ui/lib/cn'

describe('cn', () => {
  it('keeps a text style and a text colour together', () => {
    expect(cn('text-action-sm text-action')).toBe('text-action-sm text-action')
  })

  it('lets the later token class of the same kind win', () => {
    expect(cn('bg-action text-fg', 'bg-surface')).toBe('text-fg bg-surface')
    expect(cn('rounded-control', 'rounded-pill')).toBe('rounded-pill')
    expect(cn('h-control-md', 'h-control-lg')).toBe('h-control-lg')
    expect(cn('text-badge', 'text-caption')).toBe('text-caption')
  })
})
