import type { Meta, StoryObj } from '@storybook/react-vite'
import { GoogleIcon, WhatsAppIcon } from '#ui/atoms/brand-icons'

const meta = {
  title: 'Atoms/BrandIcons',
  component: GoogleIcon,
} satisfies Meta<typeof GoogleIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Google: Story = { args: { size: 'md' } }
export const WhatsApp: Story = {
  args: { size: 'lg' },
  render: (args) => <WhatsAppIcon {...args} className="text-success" />,
}
