import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Plus, Save } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '#ui/atoms/button'

describe('Button', () => {
  it('is a button of type button that runs its action', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Guardar cambios</Button>)
    const button = screen.getByRole('button', { name: 'Guardar cambios' })
    expect(button).toHaveAttribute('type', 'button')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('draws the icon before the label and hides it from screen readers', () => {
    render(<Button iconLeft={Plus}>Agregar</Button>)
    const button = screen.getByRole('button', { name: 'Agregar' })
    const svg = button.querySelector('svg')
    expect(button.firstElementChild).toBe(svg)
    expect(svg).toHaveAttribute('aria-hidden', 'true')
  })

  it('keeps the label while loading, disables itself and marks itself busy', async () => {
    const onClick = vi.fn()
    render(
      <Button loading iconLeft={Save} onClick={onClick}>
        Guardar cambios
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Guardar cambios' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button.querySelector('.animate-spin')).not.toBeNull()
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders a link with the button look through asChild, without losing its props', () => {
    render(
      <Button asChild variant="outline" data-testid="link">
        <a href="/sedes">Ver sedes</a>
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Ver sedes' })
    expect(link).toHaveAttribute('href', '/sedes')
    expect(link).toHaveAttribute('data-testid', 'link')
    expect(link.className).toContain('border-border')
  })

  it('merges className and forwards the ref', () => {
    let node: HTMLButtonElement | null = null
    render(
      <Button className="w-40" ref={(el) => void (node = el)}>
        Exportar
      </Button>,
    )
    expect(node).toBe(screen.getByRole('button'))
    expect(screen.getByRole('button').className).toContain('w-40')
  })

  it('renders on the server', () => {
    const html = renderToStaticMarkup(
      <Button variant="danger-solid" iconLeft={Plus}>
        Eliminar
      </Button>,
    )
    expect(html).toContain('Eliminar')
    expect(html).toContain('bg-danger-action')
  })
})
