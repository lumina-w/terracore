import { Button, type ButtonProps } from '@/components/legacy-ui/atoms/button'
import { Icon } from '@/components/legacy-ui/atoms/icon'

/**
 * The Cerrar button of every modal footer: orange text with its icon (the `tertiary`
 * button), so it reads as leaving, not as an action next to Editar or Eliminar.
 */
export function ModalCloseButton({
  onClick,
  className,
  size,
}: {
  onClick: () => void
  className?: string
  /** `sm` inside a popover footer, where the other actions are small too. */
  size?: ButtonProps['size']
}) {
  return (
    <Button
      variant="tertiary"
      size={size}
      iconLeft={<Icon name="x" size={16} />}
      onClick={onClick}
      className={className}
    >
      Cerrar
    </Button>
  )
}
