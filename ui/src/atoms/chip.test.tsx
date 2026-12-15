import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Chip } from '#ui/atoms/chip'

describe('Chip', () => {
  it('toggles on its own when uncontrolled', async () => {
    const onPressedChange = vi.fn()
    render(<Chip onPressedChange={onPressedChange}>Dados de baja</Chip>)
    const chip = screen.getByRole('button', { name: 'Dados de baja' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    expect(onPressedChange).toHaveBeenCalledWith(true)
  })

  it('follows the pressed prop when controlled', async () => {
    function Controlled() {
      const [on, setOn] = useState(true)
      return (
        <Chip pressed={on} onPressedChange={setOn}>
          Vacas
        </Chip>
      )
    }
    render(<Controlled />)
    const chip = screen.getByRole('button', { name: 'Vacas' })
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('toggles from the keyboard', async () => {
    render(<Chip>Machos</Chip>)
    screen.getByRole('button').focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows a count after the text', () => {
    render(<Chip count={12}>Activos</Chip>)
    expect(screen.getByRole('button')).toHaveTextContent('Activos12')
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<Chip defaultPressed>Hembras</Chip>)).toContain(
      'aria-pressed="true"',
    )
  })
})
