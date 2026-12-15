import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { ArrowRight, X } from 'lucide-react'
import { TextAction } from '#ui/atoms/text-action'

const meta = {
  title: 'Atoms/TextAction',
  component: TextAction,
  args: { children: 'Ver todas', onClick: fn() },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof TextAction>

export default meta
type Story = StoryObj<typeof meta>

export const Accent: Story = { args: { tone: 'accent' } }
export const Inverse: Story = {
  args: { tone: 'inverse', children: 'Omitir recorrido' },
  decorators: [
    (Story) => (
      <div className="inline-flex rounded-card bg-surface-inverse p-3">
        <Story />
      </div>
    ),
  ],
}
export const ExtraSmall: Story = { args: { size: 'xs', icon: ArrowRight } }
export const Small: Story = { args: { size: 'sm', icon: ArrowRight } }
export const WithIcon: Story = { args: { icon: X, children: 'Cerrar' } }
export const Disabled: Story = { args: { disabled: true, children: 'Reenviando código' } }
export const AsLink: Story = {
  args: { asChild: true, children: <a href="#recuperar">¿Olvidaste tu contraseña?</a> },
}

export const Activates: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Ver todas' }))
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}
