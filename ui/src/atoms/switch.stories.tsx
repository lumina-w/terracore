import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Label } from '#ui/atoms/label'
import { Switch } from '#ui/atoms/switch'

const meta = {
  title: 'Atoms/Switch',
  component: Switch,
  args: { 'aria-label': 'Avisos por WhatsApp', onCheckedChange: fn() },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}
export const On: Story = { args: { defaultChecked: true } }
export const Disabled: Story = { args: { disabled: true } }
export const DisabledOn: Story = { args: { disabled: true, defaultChecked: true } }

export const WithLabel: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Switch {...args} id="north" aria-label={undefined} />
      <Label htmlFor="north">Sede norte</Label>
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const sw = within(canvasElement).getByRole('switch', { name: 'Sede norte' })
    await userEvent.click(sw)
    await expect(sw).toBeChecked()
    await userEvent.keyboard(' ')
    await expect(sw).not.toBeChecked()
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2)
  },
}
