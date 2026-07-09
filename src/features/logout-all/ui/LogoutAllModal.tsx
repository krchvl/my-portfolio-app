import { BaseModal } from '@/shared/ui/overlays/BaseModal/BaseModal';

interface LogoutAllModalProps {
  onClose: () => void;
}

export function LogoutAllModal({ onClose }: LogoutAllModalProps) {
  const handleLogoutAll = () => {};

  return (
    <BaseModal
      title="Выйти из всех устройств?"
      description="Вы останетесь в системе только на текущем устройстве. Для входа на других устройствах потребуется заново ввести пароль."
      confirmText="Выйти из всех устройств"
      confirmVariant="danger"
      onClose={onClose}
      onConfirm={handleLogoutAll}
    />
  );
}
