import { useState } from 'react';
import { Dialog, DialogContent, BaseModal } from '@/shared/ui/overlays';
import { Button, Select, Input } from '@/shared/ui/controls';
import { Card } from '@/shared/ui/layout';
import { ArrowUpDown, Info } from 'lucide-react';
import { useGetAccountsQuery, useTransferFundsMutation } from '@/entities/account';
import { isCustomError } from '@/shared/lib/api';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

interface TransferModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TransferModal = ({ open, onOpenChange }: TransferModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6">
        <TransferForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

interface TransferFormProps {
  onClose: () => void;
}

const TransferForm = ({ onClose }: TransferFormProps) => {
  const { notify, notifyError } = useNotify();
  const { t } = useLang();
  const { format, symbol, toActiveCurrency, toBaseCurrency } = useCurrency();

  const tm = t.portfolio?.transferModal;

  const { data: accounts, isLoading: isAccountsLoading, isSuccess } = useGetAccountsQuery();
  const [transferFunds, { isLoading: isTransferring }] = useTransferFundsMutation();

  const [selectedFromId, setSelectedFromId] = useState<string>('');
  const [selectedToId, setSelectedToId] = useState<string>('');
  const [amountStr, setAmountStr] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  const defaultFromId = accounts && accounts.length >= 2 ? accounts[0].id : '';
  const defaultToId = accounts && accounts.length >= 2 ? accounts[1].id : '';

  const fromAccountId = selectedFromId || defaultFromId;
  const toAccountId = selectedToId || defaultToId;

  const fromAccount = accounts?.find((a) => a.id === fromAccountId);
  const toAccount = accounts?.find((a) => a.id === toAccountId);

  const rawFromBalance = fromAccount?.balance ?? 0;
  const activeFromBalance = toActiveCurrency(rawFromBalance);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmountStr(e.target.value);
    setServerError(null);
  };

  const handlePercentClick = (percent: number) => {
    setServerError(null);
    const calculated = Number((activeFromBalance * percent).toFixed(2));
    setAmountStr(calculated > 0 ? String(calculated) : '');
  };

  const handleSwapAccounts = () => {
    setServerError(null);
    setSelectedFromId(toAccountId);
    setSelectedToId(fromAccountId);
  };

  const amount = parseFloat(amountStr) || 0;

  let validationError: string | null = null;
  if (amount <= 0) {
    validationError = tm?.validation?.minAmount;
  } else if (fromAccountId === toAccountId) {
    validationError = tm?.validation?.sameAccount;
  } else if (isSuccess && amount > activeFromBalance) {
    validationError = tm?.validation?.insufficientFunds;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validationError || isAccountsLoading) return;
    setServerError(null);

    try {
      const amountInBase = toBaseCurrency(amount);

      await transferFunds({
        fromAccountId,
        toAccountId,
        amount: amountInBase,
      }).unwrap();

      notify({
        title: t.shared?.form?.success ?? 'Успешно',
        description: `${format(amount, { decimals: 2, convert: false })} переведено на ${getAccountName(toAccount?.id ?? '').toLowerCase()}`,
        category: 'portfolio',
      });
      onClose();
    } catch (err: unknown) {
      notifyError(t.shared?.unknownError ?? 'Ошибка', 'Не удалось выполнить перевод');
      const errorMessage = isCustomError(err) ? err.error : t.shared?.unknownError;
      setServerError(errorMessage);
    }
  };

  const getAccountName = (accountId: string) => {
    const findResult = accounts?.find((account) => account.id === accountId);

    return findResult?.type === 'investment'
      ? t.dashboard.investmentAccount
      : t.dashboard.regularAccount;
  };

  const renderFooter = () => (
    <div className="mt-4 flex flex-col gap-2">
      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={isTransferring}
        disabled={!!validationError || isAccountsLoading}
        className="w-full font-semibold"
      >
        {tm?.action}
      </Button>
      <Button
        type="button"
        variant="transparent"
        size="lg"
        onClick={onClose}
        disabled={isTransferring}
        className="text-foreground-secondary hover:text-foreground w-full"
      >
        {t.shared?.form?.cancel ?? 'Отмена'}
      </Button>
    </div>
  );

  return (
    <form onSubmit={handleSubmit}>
      <BaseModal
        title={tm?.title}
        description={tm?.subtitle}
        onClose={onClose}
        footer={renderFooter()}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-caption text-foreground-secondary font-medium tracking-wider uppercase">
              {tm?.from}
            </label>
            <Select
              value={fromAccountId}
              onChange={(e) => {
                setSelectedFromId(e.target.value);
                setServerError(null);
              }}
              disabled={isTransferring || isAccountsLoading}
            >
              {accounts?.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {getAccountName(acc.id)} — {format(acc.balance, { decimals: 2 })}
                </option>
              ))}
            </Select>
          </div>

          <div className="-my-1 flex justify-center">
            <Button
              type="button"
              variant="secondary"
              onClick={handleSwapAccounts}
              disabled={isTransferring || isAccountsLoading}
              className="flex size-9 items-center justify-center rounded-full p-0"
            >
              <ArrowUpDown className="size-4" />
            </Button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-caption text-foreground-secondary font-medium tracking-wider uppercase">
              {tm?.to}
            </label>
            <Select
              value={toAccountId}
              onChange={(e) => {
                setSelectedToId(e.target.value);
                setServerError(null);
              }}
              disabled={isTransferring || isAccountsLoading}
            >
              {accounts?.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {getAccountName(acc.id)} — {format(acc.balance, { decimals: 2 })}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="amount"
                className="text-caption text-foreground-secondary font-medium tracking-wider uppercase"
              >
                {tm?.amount}
              </label>
              <span className="text-caption text-foreground-muted">
                {tm?.available}{' '}
                <span className="text-foreground-secondary font-medium">
                  {format(rawFromBalance, { decimals: 2 })}
                </span>
              </span>
            </div>
            <Input
              id="amount"
              type="number"
              step="any"
              min="0"
              placeholder="0"
              value={amountStr}
              onChange={handleAmountChange}
              disabled={isTransferring || isAccountsLoading}
              rightIcon={<span className="font-medium">{symbol}</span>}
              error={!!validationError && amount > 0}
              className="text-base font-medium"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[0.25, 0.5, 0.75, 1.0].map((pct) => (
              <Button
                key={pct}
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handlePercentClick(pct)}
                disabled={isTransferring || isAccountsLoading}
                className="w-full text-xs font-medium"
              >
                {pct === 1.0 ? t.shared?.all : `${pct * 100}%`}
              </Button>
            ))}
          </div>

          <Card
            variant="secondary"
            size="sm"
            className="text-foreground-muted flex items-start gap-3 text-xs leading-relaxed"
          >
            <Info className="mt-0.5 size-4 shrink-0" />
            <span>{tm?.infoText}</span>
          </Card>

          {(validationError || serverError) && (
            <div className="bg-status-danger-muted rounded-ui-sm text-danger px-3 py-2 text-sm font-medium">
              {validationError || serverError}
            </div>
          )}
        </div>
      </BaseModal>
    </form>
  );
};
