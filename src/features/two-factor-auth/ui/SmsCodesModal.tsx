import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IMaskInput } from 'react-imask';

import { Input, Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { useNotify } from '@/entities/notification';

import { smsCodesSchema, type SmsCodesFormValues } from '../model/twoFactorAuthSchema';

interface SmsCodesModalProps {
  onClose: () => void;
  onBack: () => void;
}

export function SmsCodesModal({ onClose, onBack }: SmsCodesModalProps) {
  const [isCodeSent, setIsCodeSent] = useState(false);
  const { notify, notifyError } = useNotify();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SmsCodesFormValues>({
    resolver: zodResolver(smsCodesSchema),
    defaultValues: { phone: '', code: '' },
    mode: 'onChange',
  });

  const onSubmit = async () => {
    try {
      if (!isCodeSent) {
        setIsCodeSent(true);
        notify({
          title: 'SMS-коды',
          description: 'Код подтверждения отправлен на указанный номер',
          category: 'system',
        });
        return;
      }

      notify({
        title: '2FA Подключение',
        description: 'SMS-аутентификация успешно настроена',
        category: 'system',
      });
      onClose();
    } catch {
      notifyError('Ошибка проверки', 'Введен неверный код из SMS');
    }
  };

  return (
    <BaseModal
      title="Sms-коды"
      description="Получайте коды для входа на ваш номер телефона в виде SMS-сообщений."
      onClose={onClose}
      footer={
        <div className="mt-2 flex w-full justify-end gap-3">
          <Button variant="secondary" onClick={onBack} disabled={isSubmitting}>
            Отмена
          </Button>
          <Button onClick={handleSubmit(onSubmit)} variant="secondary" disabled={isSubmitting}>
            {isSubmitting ? 'Обработка...' : isCodeSent ? 'Сохранить изменения' : 'Получить код'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-caption font-semibold">Номер телефона</label>
            <div className="flex gap-2">
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, value, ref } }) => (
                  <Input
                    as={IMaskInput}
                    mask="+7 (000) 000-00-00"
                    value={value}
                    unmask={true}
                    onAccept={(unmaskedValue: string) => onChange(unmaskedValue)}
                    inputRef={ref}
                    error={!!errors.phone}
                    disabled={isCodeSent}
                    className="flex-1"
                    placeholder="+7 (999) 123-45-67"
                  />
                )}
              />
            </div>
            {errors.phone?.message && (
              <span className="text-danger text-caption">{errors.phone.message}</span>
            )}
          </div>

          {isCodeSent && (
            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-semibold">Код подтверждения</label>
              <Input
                maxLength={6}
                placeholder="Введите 6-значный код из SMS"
                className="tracking-widest"
                error={!!errors.code}
                {...register('code')}
              />
              {errors.code?.message && (
                <span className="text-danger text-caption">{errors.code.message}</span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            Как это работает
          </span>
          <ol className="text-caption text-foreground-muted flex flex-col gap-1.5 font-medium">
            <li className="flex gap-2">
              <span className="text-primary font-bold">1</span> При входе в аккаунт вы получите SMS
              с кодом
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">2</span> Введите 6-значный код из сообщения
              для подтверждения
            </li>
          </ol>
        </div>
      </div>
    </BaseModal>
  );
}
