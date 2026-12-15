import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Chip } from '#ui/atoms/chip'

const meta = {
  title: 'Atoms/Chip',
  component: Chip,
  args: { children: 'Dados de baja', onPressedChange: fn() },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = { args: { defaultPressed: false } }
export const On: Story = { args: { defaultPressed: true } }
export const WithCount: Story = { args: { children: 'Activos', count: 12 } }
export const WithCountOn: Story = { args: { children: 'Activos', count: 12, defaultPressed: true } }
export const Disabled: Story = { args: { disabled: true } }

export const Toggles: Story = {
  play: async ({ canvasElement, args }) => {
    const chip = within(canvasElement).getByRole('button', { name: 'Dados de baja' })
    await userEvent.click(chip)
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard(' ')
    await expect(chip).toHaveAttribute('aria-pressed', 'false')
    await expect(args.onPressedChange).toHaveBeenCalledTimes(2)
  },
}
