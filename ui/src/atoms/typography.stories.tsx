import type { Meta, StoryObj } from '@storybook/react-vite'
import { Eyebrow, Heading, Text } from '#ui/atoms/typography'

const meta = {
  title: 'Atoms/Typography',
  component: Heading,
  args: { children: 'Animales' },
} satisfies Meta<typeof Heading>

export default meta
type Story = StoryObj<typeof meta>

export const Display: Story = { args: { level: 1, variant: 'display' } }
export const HeadingStyle: Story = {
  name: 'Heading',
  args: { level: 2, variant: 'heading', children: 'Nuevo animal' },
}
export const Title: Story = { args: { level: 3, variant: 'title', children: 'Datos de pago' } }

export const Body: Story = {
  render: () => <Text>Registra cada animal con su sede y su ubicación.</Text>,
}
export const BodySmall: Story = {
  render: () => <Text variant="body-sm">Bovino, 2 años, Potrero 3.</Text>,
}
export const Caption: Story = {
  render: () => (
    <Text variant="caption" tone="muted">
      Actualizado hace 5 minutos
    </Text>
  ),
}
export const ErrorMessage: Story = {
  render: () => (
    <Text variant="caption" tone="danger">
      Escribe un correo válido.
    </Text>
  ),
}
export const EyebrowLine: Story = {
  name: 'Eyebrow',
  render: () => (
    <div className="flex flex-col gap-1">
      <Eyebrow>Inventario</Eyebrow>
      <Heading level={1} variant="display">
        Insumos
      </Heading>
    </div>
  ),
}
