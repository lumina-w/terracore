import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from '#ui/atoms/switch'

const meta = {
  title: 'Atoms/Switch',
  component: Switch,
  tags: ['experimental'],
  args: { checked: true, onCheckedChange: () => {}, label: 'Alertas por WhatsApp' },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const On: Story = {}
export const Off: Story = { args: { checked: false } }
