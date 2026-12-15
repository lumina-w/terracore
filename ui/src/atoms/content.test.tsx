import { fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Divider } from '#ui/atoms/divider'
import { Skeleton } from '#ui/atoms/skeleton'
import { Swatch } from '#ui/atoms/swatch'
import { Eyebrow, Heading, Text } from '#ui/atoms/typography'
import { UserPhoto } from '#ui/atoms/user-photo'

describe('Divider', () => {
  it('is a separator, named when it has a label', () => {
    render(
      <>
        <Divider />
        <Divider label="o" />
      </>,
    )
    expect(screen.getAllByRole('separator')).toHaveLength(2)
    expect(screen.getByRole('separator', { name: 'o' })).toBeInTheDocument()
  })
})

describe('UserPhoto', () => {
  it('shows the initials without a photo and is named after the person', () => {
    render(<UserPhoto name="Ana María Rojas" />)
    expect(screen.getByRole('img', { name: 'Ana María Rojas' })).toHaveTextContent('AR')
  })

  it('falls back to the initials when the photo fails to load', () => {
    const { container } = render(<UserPhoto name="Luis" src="/media/a.webp" />)
    const img = container.querySelector('img')
    expect(img).not.toBeNull()
    fireEvent.error(img as HTMLImageElement)
    expect(screen.getByRole('img', { name: 'Luis' })).toHaveTextContent('L')
  })
})

describe('Typography', () => {
  it('separates the outline level from the look', () => {
    render(
      <Heading level={1} variant="display">
        Animales
      </Heading>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Animales' }).className).toContain(
      'text-display',
    )
  })

  it('renders the text style on another element through asChild', () => {
    render(
      <Text asChild variant="caption" tone="muted">
        <span>Actualizado hace 5 min</span>
      </Text>,
    )
    expect(screen.getByText('Actualizado hace 5 min').tagName).toBe('SPAN')
  })

  it('renders on the server', () => {
    const html = renderToStaticMarkup(
      <>
        <Eyebrow>Inventario</Eyebrow>
        <Skeleton shape="circle" />
        <Swatch tone="success" shape="dot" />
      </>,
    )
    expect(html).toContain('text-overline')
    expect(html).toContain('rounded-round')
    expect(html).toContain('bg-success')
  })
})
