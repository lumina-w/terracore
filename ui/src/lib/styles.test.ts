import { describe, expect, it } from 'vitest'
import { focusRing } from '#ui/lib/styles'

describe('focusRing', () => {
  // `outline-none` leaves --tw-outline-style at none and `outline-2` only reads it:
  // without an explicit style on focus the ring has a width and a colour but no line.
  it('draws a solid outline on keyboard focus after removing the default one', () => {
    const classes = focusRing.split(' ')
    expect(classes).toContain('outline-none')
    expect(classes).toContain('focus-visible:outline-solid')
    expect(classes).toContain('focus-visible:outline-2')
  })
})
