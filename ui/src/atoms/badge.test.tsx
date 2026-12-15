import { render, screen } from '@testing-library/react'
import { ShieldCheck } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Badge } from '#ui/atoms/badge'
import { CountBadge } from '#ui/atoms/count-badge'
import { StatusDot } from '#ui/atoms/status-dot'

describe('Badge', () => {
  it('shows its text with the tone dot first', () => {
    const { container } = render(<Badge tone="success">Activo</Badge>)
    expect(screen.getByText('Activo')).toBeInTheDocument()
    const dot = container.firstElementChild?.firstElementChild
    expect(dot).toHaveAttribute('aria-hidden', 'true')
    expect(dot?.className).toContain('bg-success')
  })

  it('drops the dot on request and puts an icon in its place', () => {
    const { container, rerender } = render(<Badge dot={false}>Sin verificar</Badge>)
    expect(container.firstElementChild?.children).toHaveLength(0)
    rerender(
      <Badge tone="brand" icon={ShieldCheck}>
        Verificado
      </Badge>,
    )
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<Badge tone="danger">Vencida</Badge>)).toContain('text-fg-danger')
  })
})

describe('CountBadge', () => {
  it('caps the number and hides itself from screen readers', () => {
    const { container } = render(<CountBadge count={140} />)
    expect(container.firstElementChild).toHaveTextContent('99+')
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('is a dot without a number', () => {
    const { container } = render(<CountBadge />)
    expect(container.firstElementChild).toBeEmptyDOMElement()
  })
})

describe('StatusDot', () => {
  it('is decorative unless it has a label', () => {
    const { container, rerender } = render(<StatusDot />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    rerender(<StatusDot label="Pendiente de sincronizar" />)
    expect(screen.getByRole('img', { name: 'Pendiente de sincronizar' })).toBeInTheDocument()
  })
})
