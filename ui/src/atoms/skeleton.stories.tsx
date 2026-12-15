import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton } from '#ui/atoms/skeleton'

const meta = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
  decorators: [
    (Story) => (
      <div className="max-w-sm" aria-busy="true">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Text: Story = { args: { shape: 'text' } }
export const Block: Story = { args: { shape: 'block' } }
export const Circle: Story = { args: { shape: 'circle' } }
export const Composed: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Skeleton shape="circle" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="w-2/3" />
        <Skeleton className="w-1/3" />
      </div>
    </div>
  ),
}
