import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Search } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Input } from '#ui/atoms/input'
import { Label } from '#ui/atoms/label'
import { Text } from '#ui/atoms/typography'

describe('Input and Label', () => {
  it('takes its name from the label and accepts typing', async () => {
    render(
      <>
        <Label htmlFor="name" required>
          Nombre
        </Label>
        <Input id="name" required />
      </>,
    )
    const field = screen.getByRole('textbox', { name: /Nombre/ })
    await userEvent.type(field, 'Lote norte')
    expect(field).toHaveValue('Lote norte')
    expect(field).toBeRequired()
  })

  it('marks an invalid value and points at its message', () => {
    render(
      <>
        <Input aria-label="Correo" invalid aria-describedby="err" />
        <Text id="err" variant="caption" tone="danger">
          Escribe un correo válido.
        </Text>
      </>,
    )
    const field = screen.getByRole('textbox', { name: 'Correo' })
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('Escribe un correo válido.')
  })

  it('draws the icons inside the field and keeps className on the wrapper', () => {
    const { container } = render(
      <Input aria-label="Buscar" iconLeft={Search} className="max-w-xs" />,
    )
    expect(container.firstElementChild?.className).toContain('max-w-xs')
    expect(screen.getByRole('textbox').className).toContain('pl-9')
  })

  it('cannot be typed into when disabled', async () => {
    render(<Input aria-label="Código" disabled />)
    await userEvent.type(screen.getByRole('textbox'), 'x')
    expect(screen.getByRole('textbox')).toHaveValue('')
  })

  it('shows the optional text after the label', () => {
    render(<Label optionalText="(opcional)">Notas</Label>)
    expect(screen.getByText('(opcional)')).toBeInTheDocument()
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<Input aria-label="Peso" size="lg" />)).toContain('h-control-lg')
  })
})
