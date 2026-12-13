import { useNavigate } from 'react-router-dom'
import { ModalCloseButton } from '@terracore/ui/molecules/modal-close'
import { Button } from '@terracore/ui/atoms/button'
import { Icon } from '@terracore/ui/atoms/icon'
import { DialogCard } from '@/components/molecules/dialog-card'

interface Props {
  onClose: () => void
}

export function PastDueModal({ onClose }: Props) {
  const navigate = useNavigate()

  return (
    <DialogCard
      icon="credit-card"
      tone="danger"
      title="Acceso de solo lectura"
      description="Tu último cobro falló. Actualiza tu método de pago para volver a crear, editar y eliminar registros."
      onBackdropClick={onClose}
      footer={
        <>
          <ModalCloseButton onClick={onClose} />
          <Button
            variant="primary"
            iconLeft={<Icon name="credit-card" size={16} />}
            className="cursor-pointer"
            onClick={() => {
              onClose()
              navigate('/suscripcion')
            }}
          >
            Actualizar tarjeta
          </Button>
        </>
      }
    />
  )
}
