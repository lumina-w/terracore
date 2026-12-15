import { render, screen } from '@testing-library/react'
import { Beef } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TypeIconChip } from '#ui/atoms/type-icon-chip'

describe('TypeIconChip', () => {
  it('is an image named after its type', () => {
    render(<TypeIconChip icon={Beef} label="Bovino" tone="accent" />)
    expect(screen.getByRole('img', { name: 'Bovino' }).className).toContain('bg-accent-subtle')
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<TypeIconChip icon={Beef} label="Bovino" size="xl" />)).toContain(
      'size-control-lg',
    )
  })
})
