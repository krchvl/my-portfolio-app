import { BaseModal } from '@/shared/ui/overlays/BaseModal/BaseModal';
import { useLang } from '@/shared/lib/localization';

interface LogoutAllModalProps {
  onClose: () => void;
}

export function LogoutAllModal({ onClose }: LogoutAllModalProps) {
  const { t } = useLang();
  const handleLogoutAll = () => {};

  return (
    <BaseModal
      title={t.settings.security.logoutAll.title}
      description={t.settings.security.logoutAll.fullDescription}
      confirmText={t.settings.security.logoutAll.title}
      confirmVariant="danger"
      onClose={onClose}
      onConfirm={handleLogoutAll}
    />
  );
}
