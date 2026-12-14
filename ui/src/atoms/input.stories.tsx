import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from '#ui/atoms/input'

const meta = {
  title: 'Atoms/Input',
  component: Input,
  tags: ['experimental'],
  args: { 'aria-label': 'Nombre', placeholder: 'Nombre del insumo' },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Invalid: Story = { args: { invalid: true } }
export const WithSuffix: Story = { args: { suffix: 'kg', placeholder: '0' } }
