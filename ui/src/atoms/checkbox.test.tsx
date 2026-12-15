import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from '#ui/atoms/checkbox'
import { Label } from '#ui/atoms/label'
import { Switch } from '#ui/atoms/switch'

describe('Checkbox', () => {
  it('checks on click when uncontrolled and reports the change', async () => {
    const onCheckedChange = vi.fn()
    render(
      <>
        <Checkbox id="terms" onCheckedChange={onCheckedChange} />
        <Label htmlFor="terms">Acepto los Términos</Label>
      </>,
    )
    const box = screen.getByRole('checkbox', { name: 'Acepto los Términos' })
    await userEvent.click(screen.getByText('Acepto los Términos'))
    expect(box).toBeChecked()
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it('follows checked when controlled, including the mixed state', async () => {
    function Controlled() {
      const [checked, setChecked] = useState<boolean | 'indeterminate'>('indeterminate')
      return (
        <Checkbox aria-label="Todas las filas" checked={checked} onCheckedChange={setChecked} />
      )
    }
    render(<Controlled />)
    const box = screen.getByRole('checkbox')
    expect(box).toHaveAttribute('aria-checked', 'mixed')
    await userEvent.click(box)
    expect(box).toBeChecked()
  })

  it('toggles from the keyboard', async () => {
    render(<Checkbox aria-label="Fila 1" />)
    screen.getByRole('checkbox').focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<Checkbox aria-label="Fila" defaultChecked />)).toContain(
      'aria-checked="true"',
    )
  })
})

describe('Switch', () => {
  it('turns on when uncontrolled', async () => {
    render(<Switch aria-label="Avisos por WhatsApp" />)
    const sw = screen.getByRole('switch', { name: 'Avisos por WhatsApp' })
    await userEvent.click(sw)
    expect(sw).toBeChecked()
  })

  it('follows checked when controlled', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Sede norte" checked={false} onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(screen.getByRole('switch')).not.toBeChecked()
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<Switch aria-label="Sede" defaultChecked />)).toContain(
      'role="switch"',
    )
  })
})
