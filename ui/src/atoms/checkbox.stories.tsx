import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from '#ui/atoms/checkbox'

const meta = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
  tags: ['experimental'],
  args: { label: 'Acepto los Términos', defaultChecked: true },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Checked: Story = {}
export const WithDescription: Story = {
  args: { defaultChecked: false, description: 'Puedes cambiarlo después.' },
}
export const Disabled: Story = { args: { disabled: true } }
