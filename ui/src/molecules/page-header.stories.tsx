import type { Meta, StoryObj } from '@storybook/react-vite'
import { PageHeader } from '#ui/molecules/page-header'

const meta = {
  title: 'Molecules/PageHeader',
  component: PageHeader,
  tags: ['experimental'],
  args: { title: 'Inventario', subtitle: 'Insumos y herramientas de tu operación.' },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
