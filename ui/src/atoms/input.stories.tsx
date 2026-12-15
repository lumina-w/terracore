import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { CalendarDays, Search } from 'lucide-react'
import { Input } from '#ui/atoms/input'
import { Label } from '#ui/atoms/label'
import { Text } from '#ui/atoms/typography'

const meta = {
  title: 'Atoms/Input',
  component: Input,
  args: { 'aria-label': 'Nombre', placeholder: 'Ej. Lote norte' },
  argTypes: { iconLeft: { control: false }, iconRight: { control: false } },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Small: Story = { args: { size: 'sm' } }
export const Medium: Story = { args: { size: 'md' } }
export const Large: Story = { args: { size: 'lg' } }
export const IconLeft: Story = {
  args: { iconLeft: Search, 'aria-label': 'Buscar', placeholder: 'Buscar' },
}
export const IconRight: Story = {
  args: { iconRight: CalendarDays, 'aria-label': 'Fecha', placeholder: 'AAAA-MM-DD' },
}
export const Filled: Story = { args: { defaultValue: 'Lote norte' } }
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Sede principal' } }
export const ReadOnly: Story = { args: { readOnly: true, defaultValue: 'BOV-014' } }

export const Invalid: Story = {
  render: (args) => (
    <div className="flex max-w-xs flex-col gap-1.5">
      <Label htmlFor="email" required>
        Correo
      </Label>
      <Input {...args} id="email" aria-label={undefined} invalid aria-describedby="email-error" />
      <Text id="email-error" variant="caption" tone="danger">
        Escribe un correo válido.
      </Text>
    </div>
  ),
  args: { defaultValue: 'ana@', placeholder: undefined },
}

export const Typing: Story = {
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Nombre' })
    await userEvent.type(field, 'Potrero 3')
    await expect(field).toHaveValue('Potrero 3')
  },
}
