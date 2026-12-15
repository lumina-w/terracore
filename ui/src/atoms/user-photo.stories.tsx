import type { Meta, StoryObj } from '@storybook/react-vite'
import { UserPhoto } from '#ui/atoms/user-photo'

// A drawn placeholder, so the story needs no network and shows no real person.
const photo =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#8fbda3"/><circle cx="32" cy="26" r="12" fill="#eef5f1"/><path d="M10 64c2-14 12-20 22-20s20 6 22 20z" fill="#eef5f1"/></svg>',
  )

const meta = {
  title: 'Atoms/UserPhoto',
  component: UserPhoto,
  args: { name: 'Ana María Rojas' },
} satisfies Meta<typeof UserPhoto>

export default meta
type Story = StoryObj<typeof meta>

export const Brand: Story = { args: { tone: 'brand' } }
export const Light: Story = { args: { tone: 'light' } }
export const WithPhoto: Story = { args: { src: photo } }
export const BrokenPhoto: Story = { args: { src: '/media/missing.webp' } }
export const ExtraSmall: Story = { args: { size: 'xs' } }
export const Small: Story = { args: { size: 'sm' } }
export const Medium: Story = { args: { size: 'md' } }
export const Large: Story = { args: { size: 'lg' } }
export const ExtraLarge: Story = { args: { size: 'xl' } }
