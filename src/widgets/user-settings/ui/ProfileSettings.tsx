import { useState } from 'react';
import { useGetUserProfileQuery } from '@/entities/user';
import { Button } from '@/shared/ui/controls';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { Card } from '@/shared/ui/layout';
import { Avatar } from '@/shared/ui/data-display';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/overlays';
import { UpdateProfileForm } from '@/features/update-profile';
import { isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';

export function ProfileSettings() {
  const { data: user, isLoading, error, refetch } = useGetUserProfileQuery();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { t } = useLang();

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  if (isLoading) {
    return (
      <Card variant="raised" className="flex w-full flex-col gap-5">
        <h3 className="text-muted tracking-wide uppercase">{t.settings.profile.title}</h3>
        <div className="flex w-full flex-col gap-4">
          <div className="flex items-center gap-4">
            <Skeleton className="size-20 shrink-0 rounded-full" />
            <div className="flex w-full flex-col gap-2">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
          <Skeleton className="mt-2 h-10 w-36" />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="raised" className="flex w-full items-center justify-center">
        <ErrorState
          title={t.settings.profile.errors.title}
          description={errorMessage}
          onRetry={refetch}
        />
      </Card>
    );
  }

  if (!user) return null;

  const userFallback = user.name ? user.name[0] : '?';

  return (
    <Card variant="raised" className="flex h-full w-full flex-col gap-6">
      <h3 className="text-muted tracking-wide uppercase">{t.settings.profile.title}</h3>

      <div className="flex items-center gap-4">
        <Avatar
          src={user.avatarUrl}
          alt={user.name}
          fallback={userFallback}
          className="size-20"
          shape="circle"
        />
        <div className="flex min-w-0 flex-col">
          <span className="text-foreground truncate text-2xl font-semibold">{user.name}</span>
          <span className="text-body truncate">{user.email}</span>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger>
          <Button type="button" variant="primary" className="px-4" size="sm">
            {t.settings.profile.change}
          </Button>
        </DialogTrigger>
        <DialogContent variant="default">
          <UpdateProfileForm onSuccess={() => setIsDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </Card>
  );
}
