import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useGetUserProfileQuery, useUpdateProfileMutation } from '@/entities/user';
import { Button } from '@/shared/ui/controls';
import { DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/shared/ui/overlays';
import { Avatar } from '@/shared/ui/data-display';
import { Skeleton } from '@/shared/ui/feedback';
import { updateProfileSchema, type ProfileFormValues } from '../model/filterSchema';
import { useRef, useState, useEffect, useMemo } from 'react';
import { useLang } from '@/shared/lib/localization';
import { useNotify } from '@/entities/notification';

interface UpdateProfileFormProps {
  onSuccess?: () => void;
}

export function UpdateProfileForm({ onSuccess }: UpdateProfileFormProps) {
  const { notify, notifyError } = useNotify();
  const { data: user, isLoading: isProfileLoading } = useGetUserProfileQuery();
  const [updateProfile, { isLoading: isProfileUpdating }] = useUpdateProfileMutation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { t } = useLang();

  const schema = useMemo(() => updateProfileSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(schema),
    values: user ? { name: user.name, email: user.email } : undefined,
  });

  const avatarFileWatch = useWatch({
    control,
    name: 'avatarFile',
  });

  useEffect(() => {
    async function changePreviewUrl() {
      if (avatarFileWatch && avatarFileWatch.length > 0) {
        const file = avatarFileWatch[0];
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
      }
    }

    changePreviewUrl();
  }, [avatarFileWatch]);

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('email', data.email);

      if (data.avatarFile && data.avatarFile.length > 0) {
        formData.append('avatar', data.avatarFile[0]);
      }

      await updateProfile(formData).unwrap();
      onSuccess?.();

      notify({
        title: t.settings.profile.edit.notifications.title,
        description:
          t.settings.profile.edit.notifications.successDescription ||
          'Вы успешно изменили настройки профиля.',
        category: 'system',
      });
    } catch {
      notifyError(
        t.settings.profile.edit.notifications.title,
        t.settings.profile.edit.notifications.errorDescription ||
          'Произошла ошибка при изменении настроек профиля.',
      );
    }
  };

  if (isProfileLoading) {
    return (
      <div className="flex flex-col gap-5">
        <DialogHeader>
          <DialogTitle className="text-foreground-secondary text-muted leading-normal font-normal tracking-wide uppercase">
            {t.settings.profile.edit.title}
          </DialogTitle>
        </DialogHeader>

        <div className="border-border flex items-center gap-4 border-b pb-4">
          <Skeleton className="size-20 shrink-0 rounded-full" />
          <div className="flex w-full flex-col gap-1.5">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-10 w-full" />
        </div>

        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-10 w-full" />
        </div>

        <DialogFooter>
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-28" />
        </DialogFooter>
      </div>
    );
  }

  const { ref: registerFileRef, ...registerFileProps } = register('avatarFile');
  const userFallback = user?.name ? user.name[0] : '?';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle className="text-foreground-secondary text-muted leading-normal font-normal tracking-wide uppercase">
          {t.settings.profile.edit.title}
        </DialogTitle>
      </DialogHeader>

      <div className="border-border flex items-center gap-4 border-b pb-4">
        <Avatar
          src={previewUrl || user?.avatarUrl}
          alt={user?.name}
          fallback={userFallback}
          className="size-20"
          shape="circle"
        />
        <div className="flex flex-col gap-1.5">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={isProfileUpdating}
            {...registerFileProps}
            ref={(e) => {
              registerFileRef(e);
              fileInputRef.current = e;
            }}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            {t.settings.profile.edit.choosePhoto}
          </Button>
          {errors.avatarFile?.message ? (
            <span className="text-caption text-danger">{errors.avatarFile.message}</span>
          ) : (
            <span className="text-caption text-foreground-muted">
              {t.settings.profile.edit.fileType}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-caption font-semibold">{t.settings.profile.edit.name}</label>
        <input
          className="border-border rounded-ui bg-surface text-body hover:border-border-hover focus-visible:border-border-hover focus-visible:ring-ring h-10 border px-3.5 py-2 focus-visible:ring-2 focus-visible:outline-hidden"
          placeholder={t.settings.profile.edit.placeholderName}
          {...register('name')}
        />
        {errors.name?.message && (
          <span className="text-caption text-danger">{errors.name.message}</span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-caption font-semibold">{t.settings.profile.edit.email}</label>
        <input
          type="email"
          className="border-border rounded-ui bg-surface text-body hover:border-border-hover focus-visible:border-border-hover focus-visible:ring-ring h-10 border px-3.5 py-2 focus-visible:ring-2 focus-visible:outline-hidden"
          placeholder={t.settings.profile.edit.placeholderEmail}
          {...register('email')}
        />
        {errors.email?.message && (
          <span className="text-caption text-danger">{errors.email.message}</span>
        )}
      </div>

      <DialogFooter>
        <DialogClose>
          <Button type="button" variant="secondary">
            {t.shared.form.cancel}
          </Button>
        </DialogClose>
        <Button type="submit" variant="primary" isLoading={isProfileUpdating}>
          {t.shared.form.save}
        </Button>
      </DialogFooter>
    </form>
  );
}
