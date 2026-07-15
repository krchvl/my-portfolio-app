import { type ReactNode } from 'react';
import { Button } from '@/shared/ui/controls';
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/shared/ui/overlays';
import { X } from 'lucide-react';
import { useLang } from '@/shared/lib/localization';

interface BaseModalProps {
  title: string;
  description?: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'primary' | 'danger' | 'secondary';
  isSubmitting?: boolean;
  children?: ReactNode;
  footer?: ReactNode;
}

export function BaseModal({
  title,
  description,
  onClose,
  onConfirm,
  confirmText,
  cancelText,
  confirmVariant = 'primary',
  isSubmitting,
  children,
  footer,
}: BaseModalProps) {
  const { t } = useLang();

  const confirmTextLang = isSubmitting ? t.shared.form.saving : (confirmText ?? t.shared.form.save);
  const cancelTextLang = cancelText ?? t.shared.form.cancel;

  return (
    <div className="flex flex-col gap-5">
      <DialogHeader className="relative">
        <DialogTitle className="text-foreground-secondary text-muted leading-normal font-normal tracking-wide uppercase">
          {title}
        </DialogTitle>
        {description && (
          <DialogDescription className="text-caption mt-1">{description}</DialogDescription>
        )}
        <button
          onClick={onClose}
          className="text-foreground-muted hover:text-foreground absolute top-0 right-0 cursor-pointer transition-colors"
        >
          <X className="size-5" />
        </button>
      </DialogHeader>

      {children && <div className="flex flex-col gap-4">{children}</div>}

      {footer !== undefined ? (
        footer
      ) : (
        <DialogFooter>
          <div className="flex gap-3">
            <Button className="p-0 px-4 py-2" variant="secondary" onClick={onClose}>
              {cancelTextLang}
            </Button>
            <Button className="p-0 px-4 py-2" variant={confirmVariant} onClick={onConfirm}>
              {confirmTextLang}
            </Button>
          </div>
        </DialogFooter>
      )}
    </div>
  );
}
