import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, Check, QrCode } from 'lucide-react';

import { Input, Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { useNotify } from '@/entities/notification';

import {
  authenticatorAppSchema,
  type AuthenticatorAppFormValues,
} from '../model/twoFactorAuthSchema';

interface AuthenticatorAppModalProps {
  onClose: () => void;
  onBack: () => void;
}

export function AuthenticatorAppModal({ onClose, onBack }: AuthenticatorAppModalProps) {
  const [copied, setCopied] = useState(false);
  const { notify, notifyError } = useNotify();

  const secretKey = 'JBSW Y3DE 6K2P H7XR';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthenticatorAppFormValues>({
    resolver: zodResolver(authenticatorAppSchema),
    defaultValues: { code: '' },
    mode: 'onChange',
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secretKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notifyError('Копирование', 'Не удалось скопировать ключ');
    }
  };

  const onSubmit = async () => {
    try {
      notify({
        title: '2FA Подключение',
        description: 'Приложение-аутентификатор успешно привязано',
        category: 'system',
      });
      onClose();
    } catch {
      notifyError('Ошибка привязки', 'Неверный код подтверждения');
    }
  };

  return (
    <BaseModal
      title="Приложение аутентификатор"
      description="Используйте приложение-аутентификатор для получения 6-значных кодов при входе в аккаунт."
      onClose={onClose}
      footer={
        <div className="mt-2 flex w-full justify-end gap-3">
          <Button variant="secondary" onClick={onBack} disabled={isSubmitting}>
            Отмена
          </Button>
          <Button onClick={handleSubmit(onSubmit)} variant="secondary" disabled={isSubmitting}>
            {isSubmitting ? 'Проверка...' : 'Подтвердить'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5 text-left">
        <div className="flex flex-col gap-2">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            Как это работает
          </span>
          <ol className="text-caption text-foreground-muted flex flex-col gap-1.5 font-medium">
            <li className="flex gap-2">
              <span className="text-primary font-bold">1</span> Установите приложение (Google
              Authenticator, Authy и др.)
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">2</span> Отсканируйте QR-код ниже или введите
              секретный ключ вручную
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">3</span> Введите 6-значный код из приложения
              для подтверждения
            </li>
          </ol>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <div className="bg-foreground rounded-ui flex size-32 shrink-0 items-center justify-center p-2">
            <QrCode className="text-background size-full" />
          </div>

          <div className="flex flex-1 flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-semibold">Секретный ключ</label>
              <div className="relative flex items-center">
                <Input
                  value={secretKey}
                  readOnly
                  className="bg-surface-secondary/40 pr-10 font-mono tracking-wider"
                  rightIcon={
                    copied ? (
                      <Check className="text-success size-4" />
                    ) : (
                      <Copy
                        className="text-foreground-muted hover:text-foreground size-4 cursor-pointer transition-colors"
                        onClick={handleCopy}
                      />
                    )
                  }
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-semibold">Код из приложения</label>
              <Input
                maxLength={6}
                placeholder="Введите 6-значный код"
                className="tracking-widest"
                error={!!errors.code}
                {...register('code')}
              />
              {errors.code?.message && (
                <span className="text-danger text-caption">{errors.code.message}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </BaseModal>
  );
}
