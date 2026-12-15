import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { X } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { TextAction } from '#ui/atoms/text-action'

describe('TextAction', () => {
  it('is a button with its text as the name, icon first', async () => {
    const onClick = vi.fn()
    render(
      <TextAction icon={X} onClick={onClick}>
        Cerrar
      </TextAction>,
    )
    const button = screen.getByRole('button', { name: 'Cerrar' })
    expect(button.firstElementChild?.tagName).toBe('svg')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('uses the action text style for the accent tone and plain text for inverse', () => {
    render(
      <>
        <TextAction>Ver todas</TextAction>
        <TextAction tone="inverse">Salir</TextAction>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Ver todas' }).className).toContain('text-action-sm')
    expect(screen.getByRole('button', { name: 'Salir' }).className).toContain('text-label')
  })

  it('renders a link through asChild', () => {
    render(
      <TextAction asChild>
        <a href="/recuperar">¿Olvidaste tu contraseña?</a>
      </TextAction>,
    )
    expect(screen.getByRole('link')).toHaveAttribute('href', '/recuperar')
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<TextAction size="xs">Ver todas</TextAction>)).toContain(
      'text-action-xs',
    )
  })
})
