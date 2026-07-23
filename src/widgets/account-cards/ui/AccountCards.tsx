import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState, EmptyState } from '@/shared/ui/feedback';
import { Wallet } from 'lucide-react';
import { AccountCardsItem } from './AccountCardsItem';
import { Button } from '@/shared/ui/controls';
import { useGetAccountsQuery, type FinancialAccount } from '@/entities/account';
import { isCustomError } from '@/shared/lib/api';
import { useMemo, useState } from 'react';
import { useLang } from '@/shared/lib/localization';
import { TransferModal } from '@/features/transfer';
import { TopUpModal } from '@/features/top-up';
import { WithdrawalModal } from '@/features/withdraw';

export interface AccountCardsProps {
  accountType?: FinancialAccount['type'];
  title?: string;
  showIcon?: boolean;
}

export function AccountCards({ accountType, title, showIcon }: AccountCardsProps) {
  const { t } = useLang();
  const { data: accounts = [], isLoading, error, refetch } = useGetAccountsQuery();
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isWithdrawalOpen, setIsWithdrawalOpen] = useState(false);

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  const filteredAccounts: FinancialAccount[] = useMemo(() => {
    if (!accountType) return accounts;
    return accounts.filter((acc) => acc.type === accountType);
  }, [accounts, accountType]);

  if (isLoading) {
    const skeletonCount = accountType ? 1 : 2;

    return (
      <>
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
      </>
    );
  }

  if (error) {
    return (
      <div className="grid w-full grid-cols-2 gap-6">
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
          title={t.dashboard.errors.title}
          description={t.dashboard.errors.description}
          action={<Button size="sm">Зарегистрировать новый счёт</Button>}
        />
      </Card>
    );
  }

  return (
    <>
      {filteredAccounts.map((account) => (
        <AccountCardsItem
          title={title}
          showIcon={showIcon}
          key={account.id}
          account={account}
          onTransferClick={() => setIsTransferOpen(true)}
          onTopUpClick={() => setIsTopUpOpen(true)}
          onWithdrawalClick={() => setIsWithdrawalOpen(true)}
        />
      ))}

      <TransferModal open={isTransferOpen} onOpenChange={setIsTransferOpen} />
      <TopUpModal open={isTopUpOpen} onOpenChange={setIsTopUpOpen} />
      <WithdrawalModal open={isWithdrawalOpen} onOpenChange={setIsWithdrawalOpen} />
    </>
  );
}
