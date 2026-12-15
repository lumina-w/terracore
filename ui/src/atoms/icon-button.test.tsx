import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Bell } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { CountBadge } from '#ui/atoms/count-badge'
import { IconButton } from '#ui/atoms/icon-button'

describe('IconButton', () => {
  it('takes its accessible name from label', async () => {
    const onClick = vi.fn()
    render(<IconButton icon={Bell} label="Notificaciones" onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Notificaciones' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('carries a counter as a child, hidden from screen readers', () => {
    render(
      <IconButton icon={Bell} label="Notificaciones, 3 sin leer">
        <CountBadge count={3} className="absolute -top-1 -right-1" />
      </IconButton>,
    )
    expect(screen.getByRole('button', { name: 'Notificaciones, 3 sin leer' })).toHaveTextContent(
      '3',
    )
  })

  it('renders a link through asChild', () => {
    render(
      <IconButton asChild icon={Bell} label="Actividad">
        {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- IconButton fills it through Slot */}
        <a href="/actividad" />
      </IconButton>,
    )
    expect(screen.getByRole('link', { name: 'Actividad' })).toHaveAttribute('href', '/actividad')
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<IconButton icon={Bell} label="Notificaciones" />)).toContain(
      'aria-label="Notificaciones"',
    )
  })
})
