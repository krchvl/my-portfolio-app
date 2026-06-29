import { useAppDispatch, useAppSelector } from '@/app/store/store';
import { getAccountsThunk } from '@/entities/account';
import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState, EmptyState } from '@/shared/ui/feedback';
import { Wallet } from 'lucide-react';
import AccountCardsItem from './AccountCardsItem';
import { useCallback, useEffect } from 'react';
import { Button } from '@/shared/ui/controls';

export default function AccountCards() {
  const dispatch = useAppDispatch();
  const { items: accounts, isLoading, error } = useAppSelector((state) => state.account);

  const handleFetchAccounts = useCallback(() => {
    dispatch(getAccountsThunk());
  }, [dispatch]);

  useEffect(() => {
    const accountsPromise = dispatch(getAccountsThunk());

    return () => {
      accountsPromise.abort();
    };
  }, [dispatch, handleFetchAccounts]);

  if (isLoading) {
    return (
      <div className="grid-layout-2 w-full">
        {Array.from({ length: 2 }).map((_, index: number) => (
          <Card
            key={index}
            variant="raised"
            size="md"
            className="flex min-h-36 w-full items-start justify-between"
          >
            <div className="flex w-2/3 flex-col gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-1 h-8 w-full" />
              <Skeleton className="mt-1 h-5 w-32" />
            </div>
            <Skeleton className="rounded-ui size-16 shrink-0" />
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid-layout-2 w-full">
        {Array.from({ length: 2 }).map((_, index: number) => (
          <Card
            key={index}
            variant="raised"
            size="md"
            className="flex min-h-36 w-full items-start justify-between"
          >
            <ErrorState description={error} onRetry={handleFetchAccounts} />
          </Card>
        ))}
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <Card variant="default" className="flex min-h-36 w-full items-center justify-center">
        <EmptyState
          icon={<Wallet className="size-10" />}
          title="Счета не найдены"
          description="У вас пока нет активных инвестиционных или лицевых счетов."
          action={<Button size="sm">Зарегистрировать новый счёт</Button>}
        />
      </Card>
    );
  }

  return (
    <div className="grid-layout-2 w-full">
      {accounts.map((account) => (
        <AccountCardsItem key={account.id} account={account} />
      ))}
    </div>
  );
}
