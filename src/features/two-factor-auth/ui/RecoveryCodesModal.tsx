import { useState } from 'react';
import { Shield } from 'lucide-react';

import { Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';

interface RecoveryCodesModalProps {
  onClose: () => void;
  onBack: () => void;
}

export function RecoveryCodesModal({ onClose, onBack }: RecoveryCodesModalProps) {
  const { t } = useLang();
  const { notify, notifyError } = useNotify();
  const [copied, setCopied] = useState(false);

  const codes = [
    '9F7K - 3D2L - B8MN',
    'P7MN - 3K5L - G9RT',
    'J4RT - 6P9Q - Z1XV',
    'D2QK - 8J5M - V1PL',
    '2H8K - M3PL - 9Q6D',
    'R6TR - 9B3K - M4QJ',
    'G5TR - 7B2N - K8MJ',
    'K8PL - 2M9N - D3GT',
    'L1VK - 4Q9D - 2P6H',
    'V4QJ - 6P2R - L8MK',
  ];

  const handleCopyCodes = async () => {
    try {
      await navigator.clipboard.writeText(codes.join('\n'));
      setCopied(true);
      notify({
        title: t.settings.security.twoFactorAuth.reserveCodes.title,
        description:
          t.settings.security.twoFactorAuth.reserveCodes.notifications?.success ||
          'Коды скопированы в буфер обмена',
        category: 'system',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notifyError(
        t.settings.security.twoFactorAuth.reserveCodes.copy,
        'Не удалось скопировать резервные коды',
      );
    }
  };

  return (
    <BaseModal
      title={t.settings.security.twoFactorAuth.reserveCodes.title}
      description={t.settings.security.twoFactorAuth.reserveCodes.fullDescription}
      onClose={onClose}
      footer={
        <div className="mt-2 flex w-full justify-end gap-3">
          <Button variant="secondary" onClick={onBack}>
            {t.shared.form.cancel}
          </Button>
          <Button onClick={handleCopyCodes} variant="primary">
            {copied
              ? t.settings.security.twoFactorAuth.reserveCodes.copied || 'Скопировано'
              : t.settings.security.twoFactorAuth.reserveCodes.copy || 'Скопировать коды'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="border-border bg-surface-secondary/20 rounded-ui text-foreground grid grid-cols-1 gap-x-6 gap-y-2 border p-4 font-mono text-[13px] tracking-wide sm:grid-cols-2">
          {codes.map((code, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="text-foreground-muted/60 w-5 text-right">{index + 1}.</span>
              <span>{code.replace(/^\d+\.\s/, '')}</span>
            </div>
          ))}
        </div>

        <div className="bg-warning/5 border-warning/20 rounded-ui flex items-start gap-3 border p-3.5">
          <Shield className="text-warning mt-0.5 size-5 shrink-0" />
          <span className="text-caption text-warning font-medium">
            {t.settings.security.twoFactorAuth.reserveCodes.danger}
          </span>
        </div>
      </div>
    </BaseModal>
  );
}
