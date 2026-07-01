import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState, EmptyState } from '@/shared/ui/feedback';
import { Wallet } from 'lucide-react';
import { AccountCardsItem } from './AccountCardsItem';
import { Button } from '@/shared/ui/controls';
import { useGetAccountsQuery, type FinancialAccount } from '@/entities/account';
import isCustomError from '@/shared/lib/api';
import { useMemo } from 'react';

export interface AccountCardsProps {
  accountType?: FinancialAccount['type'];
  title?: string;
  showIcon?: boolean;
}

export function AccountCards({ accountType, title, showIcon }: AccountCardsProps) {
  const { data: accounts = [], isLoading, error, refetch } = useGetAccountsQuery();

  const errorMessage = isCustomError(error) ? error.error : 'Произошла непредвиденная ошибка';

  const filteredAccounts: FinancialAccount[] = useMemo(() => {
    if (!accountType) return accounts;
    return accounts.filter((acc) => acc.type === accountType);
  }, [accounts, accountType]);

  if (isLoading) {
    const skeletonCount = accountType ? 1 : 2;

    return (
      <div className={accountType ? 'w-full' : 'grid-layout-2 w-full'}>
        {Array.from({ length: skeletonCount }).map((_, index: number) => (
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
            <ErrorState description={errorMessage} onRetry={refetch} />
          </Card>
        ))}
      </div>
    );
  }

  if (filteredAccounts.length === 0) {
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
    <div className={accountType ? 'w-full' : 'grid-layout-2 w-full'}>
      {filteredAccounts.map((account) => (
        <AccountCardsItem title={title} showIcon={showIcon} key={account.id} account={account} />
      ))}
    </div>
  );
}
