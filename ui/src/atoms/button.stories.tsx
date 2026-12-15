import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { ChevronRight, FileUp, LogOut, Plus, Save, Trash2 } from 'lucide-react'
import { Button } from '#ui/atoms/button'

const meta = {
  title: 'Atoms/Button',
  component: Button,
  args: { children: 'Guardar cambios', onClick: fn() },
  argTypes: { iconLeft: { control: false }, iconRight: { control: false } },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = { args: { variant: 'primary', iconLeft: Save } }
export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Importar o exportar', iconLeft: FileUp },
}
export const Tertiary: Story = { args: { variant: 'tertiary', children: 'Ver detalle' } }
export const Outline: Story = { args: { variant: 'outline', children: 'Cancelar' } }
export const OutlinePrimary: Story = {
  args: { variant: 'outline-primary', children: 'Exportar CSV' },
}
export const Ghost: Story = { args: { variant: 'ghost', children: 'Limpiar' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Eliminar', iconLeft: Trash2 } }
export const DangerSolid: Story = {
  args: { variant: 'danger-solid', children: 'Cerrar sesión', iconLeft: LogOut },
}

export const Small: Story = { args: { size: 'sm', iconLeft: Plus, children: 'Agregar' } }
export const Medium: Story = { args: { size: 'md', iconLeft: Plus, children: 'Agregar' } }
export const Large: Story = { args: { size: 'lg', iconLeft: Plus, children: 'Agregar' } }
export const Floating: Story = { args: { size: 'fab', iconLeft: Plus, children: 'Nuevo animal' } }
export const FullWidth: Story = { args: { fullWidth: true, children: 'Ingresar' } }

export const IconRight: Story = {
  args: { variant: 'tertiary', children: 'Siguiente', iconRight: ChevronRight },
}

export const Disabled: Story = { args: { disabled: true, iconLeft: Save } }

export const Loading: Story = {
  args: { loading: true, iconLeft: Save },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Guardar cambios' })
    await expect(button).toBeDisabled()
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

export const Activates: Story = {
  args: { iconLeft: Save },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Guardar cambios' })
    await userEvent.click(button)
    button.focus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
}

export const AsLink: Story = {
  args: { asChild: true, variant: 'outline', children: <a href="#sedes">Ver sedes</a> },
}
