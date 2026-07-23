import { useMemo, useState } from 'react';
import { useForm, Controller, useWatch, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IMaskInput } from 'react-imask';
import { Dialog, DialogContent, BaseModal } from '@/shared/ui/overlays';
import { Button, Checkbox, Input, Select } from '@/shared/ui/controls';
import { Card, Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/layout';
import { ShieldCheck, CreditCard, HelpCircle, Phone, Shield, Lock } from 'lucide-react';

import { useGetAccountsQuery, useWithdrawAccountMutation } from '@/entities/account';
import { isCustomError } from '@/shared/lib/api';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';
import { withdrawSchema, type WithdrawFormValues } from '../model/filterSchema';

type FlowStep = 'FORM' | 'SELECT_METHOD' | 'ENTER_CODE';
type AuthMethod = 'pin' | '2fa';

interface WithdrawalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const WithdrawalModal = ({ open, onOpenChange }: WithdrawalModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6">
        <WithdrawForm key={open ? 'open' : 'closed'} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

interface WithdrawFormProps {
  onClose: () => void;
}

const BANKS = [
  { id: 'sber', name: 'Сбербанк' },
  { id: 'tbank', name: 'Т-Банк' },
  { id: 'vtb', name: 'ВТБ' },
  { id: 'alfa', name: 'Альфа-Банк' },
  { id: 'gpb', name: 'Газпромбанк' },
  { id: 'ozon', name: 'Ozon Банк' },
  { id: 'wb', name: 'Wildberries Банк' },
] as const;

const calculateCommission = (amount: number, method: 'card' | 'sbp' | 'accountNumber'): number => {
  if (!amount || amount <= 0) return 0;

  switch (method) {
    case 'card': {
      const fee = amount * 0.03;
      return Math.max(30, Math.round(fee * 100) / 100);
    }
    case 'sbp': {
      if (amount <= 100000) return 0;
      const excess = amount - 100000;
      const fee = excess * 0.02;
      return Math.max(1500, Math.round(fee * 100) / 100);
    }
    case 'accountNumber': {
      return 50;
    }
    default:
      return 0;
  }
};

const WithdrawForm = ({ onClose }: WithdrawFormProps) => {
  const { notify, notifyError } = useNotify();
  const { t } = useLang();
  const { symbol, format, toBaseCurrency, toActiveCurrency } = useCurrency();

  const modalT = t.portfolio.withdrawModal;

  const { data: accounts, isLoading: isAccountsLoading } = useGetAccountsQuery();
  const [withdrawAccount, { isLoading: isSubmitting }] = useWithdrawAccountMutation();

  const [step, setStep] = useState<FlowStep>('FORM');
  const [authMethod, setAuthMethod] = useState<AuthMethod>('pin');
  const [code, setCode] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(3);

  const [activeTab, setActiveTab] = useState<'card' | 'sbp' | 'accountNumber'>('card');
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(() => withdrawSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    getValues,
    formState: { errors },
  } = useForm<WithdrawFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      method: 'card',
      amount: 25000,
      cardNumber: '',
      expiry: '',
      cvc: '',
      saveCard: false,
      phone: '',
      bank: 'sber',
    } as unknown as WithdrawFormValues,
  });

  const formErrors = errors as Record<string, unknown>;

  const amountValue = useWatch({
    control,
    name: 'amount',
    defaultValue: 25000,
  });

  const regularAccount = useMemo(() => {
    return accounts?.find((acc) => acc.type === 'regular');
  }, [accounts]);

  const commission = useMemo(() => {
    return calculateCommission(Number(amountValue) || 0, activeTab);
  }, [amountValue, activeTab]);

  const netAmount = useMemo(() => {
    const rawAmount = Number(amountValue) || 0;
    return Math.max(0, rawAmount - commission);
  }, [amountValue, commission]);

  const handleTabChange = (val: string) => {
    const method = val as 'card' | 'sbp' | 'accountNumber';
    setActiveTab(method);
    setValue('method', method);
    setServerError(null);
  };

  const handlePresetAmount = (preset: number) => {
    setValue('amount', preset, { shouldValidate: true });
    setServerError(null);
  };

  const handleSelectAll = () => {
    if (regularAccount) {
      const activeBalance = toActiveCurrency(regularAccount.balance);
      const safeAmount = Math.floor(activeBalance * 100) / 100;

      setValue('amount', safeAmount, { shouldValidate: true });
      setServerError(null);
    }
  };

  const resetFormState = () => {
    setStep('FORM');
    setCode('');
    setChallengeId(null);
    setAttemptsLeft(3);
    setServerError(null);
  };

  const onSubmit: SubmitHandler<WithdrawFormValues> = async (values) => {
    setServerError(null);

    if (values.amount <= commission) {
      setServerError(modalT.validation.amountMinCommission);
      return;
    }

    const amountInBase = toBaseCurrency(values.amount);
    try {
      const res = await withdrawAccount({
        ...values,
        amount: amountInBase,
      }).unwrap();

      if (res.status === 'REQUIRES_VERIFICATION' && res.challengeId) {
        setChallengeId(res.challengeId);
        setAttemptsLeft(res.attemptsLeft ?? 3);
        setStep('SELECT_METHOD');
      } else if (res.status === 'SUCCESS') {
        notify({
          title: modalT.notifications.successTitle,
          description: modalT.notifications.successDesc.replace(
            '{amount}',
            format(values.amount, { decimals: 0, convert: false }),
          ),
          category: 'portfolio',
        });
        onClose();
      }
    } catch (err: unknown) {
      notifyError(modalT.notifications.errorTitle, modalT.notifications.errorDesc);
      const msg = isCustomError(err) ? err.error : t.shared?.unknownError;
      setServerError(msg);
    }
  };

  const handleVerifyCode = async () => {
    if (code.length < 6 || !challengeId) return;
    setServerError(null);

    const values = getValues();
    const amountInBase = toBaseCurrency(values.amount);

    try {
      const res = await withdrawAccount({
        ...values,
        amount: amountInBase,
        challengeId,
        authMethod,
        code,
      }).unwrap();

      if (res.status === 'SUCCESS') {
        notify({
          title: modalT.notifications.successTitle,
          description: modalT.notifications.successDesc.replace(
            '{amount}',
            format(values.amount, { decimals: 0, convert: false }),
          ),
          category: 'portfolio',
        });
        onClose();
      } else if (res.status === 'INVALID_CODE') {
        setCode('');
        const nextAttempts = res.attemptsLeft ?? attemptsLeft - 1;
        setAttemptsLeft(nextAttempts);

        if (nextAttempts <= 0) {
          notifyError(
            modalT.notifications.errorTitle,
            modalT.rejected.descSub || modalT.notifications.errorDesc,
          );
          resetFormState();
        } else {
          setServerError(res.message || modalT.validation.invalidCode);
        }
      } else if (res.status === 'REJECTED') {
        notifyError(
          modalT.notifications.errorTitle,
          modalT.rejected.descSub || modalT.notifications.errorDesc,
        );
        resetFormState();
      }
    } catch (err: unknown) {
      const msg = isCustomError(err) ? err.error : t.shared?.unknownError;
      setServerError(msg);
    }
  };

  if (step === 'SELECT_METHOD') {
    return (
      <BaseModal
        title={modalT.verification.selectMethodTitle}
        onClose={onClose}
        footer={
          <div className="mt-4 flex w-full gap-3">
            <Button variant="transparent" size="lg" onClick={onClose} className="w-1/2">
              {modalT.buttons.cancel}
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={() => setStep('ENTER_CODE')}
              className="w-1/2"
            >
              {t.shared.form.continue}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4 text-center">
          <p className="text-foreground-secondary text-xs leading-relaxed">
            {modalT.verification.selectMethodDesc}
          </p>

          <div className="flex flex-col gap-2.5">
            <Card
              variant={authMethod === 'pin' ? 'default' : 'secondary'}
              className={`flex cursor-pointer items-center gap-3 border p-3.5 transition-all ${
                authMethod === 'pin' ? 'border-primary ring-primary ring-1' : 'border-border'
              }`}
              onClick={() => setAuthMethod('pin')}
            >
              <Shield className="text-foreground-muted size-5 shrink-0" />
              <div className="flex flex-col text-left">
                <span className="text-xs font-semibold">{modalT.verification.pinTitle}</span>
                <span className="text-foreground-muted text-[11px]">
                  {modalT.verification.pinDesc}
                </span>
              </div>
            </Card>

            <Card
              variant={authMethod === '2fa' ? 'default' : 'secondary'}
              className={`flex cursor-pointer items-center gap-3 border p-3.5 transition-all ${
                authMethod === '2fa' ? 'border-primary ring-primary ring-1' : 'border-border'
              }`}
              onClick={() => setAuthMethod('2fa')}
            >
              <Lock className="text-foreground-secondary size-5 shrink-0" />
              <div className="flex flex-col text-left">
                <span className="text-xs font-semibold">{modalT.verification.twoFactorTitle}</span>
                <span className="text-foreground-muted text-[11px]">
                  {modalT.verification.twoFactorDesc}
                </span>
              </div>
            </Card>
          </div>
        </div>
      </BaseModal>
    );
  }

  if (step === 'ENTER_CODE') {
    const isLastAttempt = attemptsLeft === 1;

    return (
      <BaseModal
        title={
          authMethod === 'pin'
            ? modalT.verification.enterPinTitle
            : modalT.verification.enter2faTitle
        }
        onClose={onClose}
        footer={
          <div className="mt-4">
            <span className="text-foreground-muted mx-auto block w-fit">
              mock: {authMethod === 'pin' ? '123456' : '654321'}
            </span>
            <div className="mt-4 flex w-full gap-3">
              <Button variant="transparent" size="lg" onClick={onClose} className="w-1/2">
                {modalT.buttons.cancel}
              </Button>
              <Button
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                disabled={code.length < 6}
                onClick={handleVerifyCode}
                className="w-1/2"
              >
                {t.shared.form.confirm}
              </Button>
            </div>
          </div>
        }
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="bg-primary/10 text-primary rounded-full p-3">
            <Shield className="size-6" />
          </div>

          <p className="text-foreground-secondary text-xs">
            {authMethod === 'pin'
              ? modalT.verification.enterPinDesc
              : modalT.verification.enter2faDesc}
          </p>

          <div className="my-2 w-full max-w-55">
            <Input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={code}
              autoFocus
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="••••••"
              error={!!serverError}
              disabled={isSubmitting}
              className="text-center font-mono text-xl tracking-[0.5em] placeholder:tracking-normal"
            />
          </div>

          {serverError && (
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-danger text-xs font-semibold">{serverError}</span>
              {isLastAttempt && (
                <span className="text-danger text-[11px] font-medium">
                  {modalT.verification.lastAttempt}
                </span>
              )}
            </div>
          )}

          <div className="text-foreground-muted text-xs">
            {modalT.verification.attemptsLeft}{' '}
            <span className={`font-semibold ${isLastAttempt ? 'text-danger' : 'text-foreground'}`}>
              {attemptsLeft}
            </span>
          </div>
        </div>
      </BaseModal>
    );
  }

  const renderFooter = () => (
    <div className="mt-4 flex gap-3">
      <Button
        type="button"
        variant="transparent"
        size="lg"
        onClick={onClose}
        disabled={isSubmitting}
        className="text-foreground-secondary hover:text-foreground w-1/2"
      >
        {modalT.buttons.cancel}
      </Button>
      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={isSubmitting}
        disabled={isAccountsLoading || (Number(amountValue) || 0) <= commission}
        className="w-1/2 font-semibold"
      >
        {modalT.buttons.submit}
      </Button>
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit as SubmitHandler<WithdrawFormValues>)}>
      <BaseModal
        title={modalT.title}
        description={modalT.description}
        onClose={onClose}
        footer={renderFooter()}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-caption text-foreground-secondary font-medium tracking-wider uppercase">
              {modalT.labels.methodTo}
            </label>
            <Tabs value={activeTab} onValueChange={handleTabChange}>
              <TabsList label={modalT.labels.methodTo} className="w-full justify-between">
                <TabsTrigger value="card" className="flex-1 text-center text-xs">
                  {modalT.tabs.card}
                </TabsTrigger>
                <TabsTrigger value="sbp" className="flex-1 text-center text-xs">
                  {modalT.tabs.sbp}
                </TabsTrigger>
                <TabsTrigger value="accountNumber" className="flex-1 text-center text-xs">
                  {modalT.tabs.accountNumber}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="card" className="mt-3 flex flex-col gap-3">
                <Card size="sm" className="flex flex-col gap-3">
                  <Controller
                    name="cardNumber"
                    control={control}
                    render={({ field: { onChange, value, ...field } }) => (
                      <Input
                        {...field}
                        as={IMaskInput}
                        mask="0000 0000 0000 0000"
                        unmask={false}
                        value={(value as string) ?? ''}
                        onAccept={(unmaskedValue: string) => onChange(unmaskedValue)}
                        placeholder={modalT.placeholders.cardNumber}
                        rightIcon={<CreditCard className="size-4" />}
                        error={Boolean(formErrors.cardNumber)}
                      />
                    )}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <Controller
                      name="expiry"
                      control={control}
                      render={({ field: { onChange, value, ...field } }) => (
                        <Input
                          {...field}
                          as={IMaskInput}
                          mask="00/00"
                          unmask={false}
                          value={(value as string) ?? ''}
                          onAccept={(unmaskedValue: string) => onChange(unmaskedValue)}
                          placeholder={modalT.placeholders.expiry}
                          error={Boolean(formErrors.expiry)}
                        />
                      )}
                    />

                    <Input
                      {...register('cvc')}
                      type="password"
                      maxLength={3}
                      placeholder={modalT.placeholders.cvc}
                      rightIcon={<HelpCircle className="size-4 cursor-pointer" />}
                      error={Boolean(formErrors.cvc)}
                    />
                  </div>

                  <Controller
                    name="saveCard"
                    control={control}
                    render={({ field: { value, onChange, ...field } }) => (
                      <Checkbox
                        {...field}
                        checked={!!value}
                        onChange={(e) => onChange(e.target.checked)}
                        label={
                          <span className="text-foreground-secondary text-xs font-normal">
                            {modalT.checkboxes.saveCard}
                          </span>
                        }
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </Card>
              </TabsContent>

              <TabsContent value="sbp" className="mt-3 flex flex-col gap-3">
                <Card size="sm" className="flex flex-col gap-3">
                  <Controller
                    name="phone"
                    control={control}
                    render={({ field: { onChange, value, ...field } }) => (
                      <Input
                        {...field}
                        as={IMaskInput}
                        mask="+{7} (000) 000-00-00"
                        unmask={false}
                        value={(value as string) ?? ''}
                        onAccept={(unmaskedValue: string) => onChange(unmaskedValue)}
                        placeholder="+7 (999) 000-00-00"
                        rightIcon={<Phone className="size-4" />}
                        error={Boolean(formErrors.phone)}
                      />
                    )}
                  />

                  <Select
                    {...register('bank')}
                    aria-invalid={Boolean(formErrors.bank)}
                    className={
                      formErrors.bank
                        ? 'border-danger focus-visible:border-danger focus-visible:ring-danger/20'
                        : ''
                    }
                  >
                    {BANKS.map((bank) => (
                      <option key={bank.id} value={bank.id}>
                        {bank.name}
                      </option>
                    ))}
                  </Select>
                </Card>
              </TabsContent>

              <TabsContent value="accountNumber" className="mt-3">
                <Card
                  variant="secondary"
                  size="sm"
                  className="text-foreground-muted text-center text-xs"
                >
                  {modalT.tabDescriptions.accountNumber}
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-caption text-foreground-secondary font-medium tracking-wider uppercase">
              {modalT.labels.amount}
            </label>
            <Input
              type="number"
              step="any"
              {...register('amount', { valueAsNumber: true })}
              rightIcon={<span className="font-medium">{symbol}</span>}
              error={Boolean(formErrors.amount)}
              className="text-base font-medium"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[50, 500, 1000].map((preset) => (
              <Button
                key={preset}
                type="button"
                variant={amountValue === preset ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => handlePresetAmount(preset)}
                className="w-full text-xs font-medium"
              >
                {format(preset, { decimals: 0, convert: false })}
              </Button>
            ))}
            <Button
              type="button"
              variant={
                regularAccount &&
                amountValue === Number(toActiveCurrency(regularAccount.balance).toFixed(2))
                  ? 'primary'
                  : 'secondary'
              }
              size="sm"
              onClick={handleSelectAll}
              className="w-full text-xs font-medium"
            >
              {modalT.buttons.all}
            </Button>
          </div>

          <Card variant="secondary" size="sm" className="flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-foreground-secondary">{modalT.info.commission}</span>
              <span className="font-medium">
                {commission === 0
                  ? '0 ' + symbol
                  : format(commission, { decimals: 2, convert: false })}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>{modalT.info.willGet}</span>
              <span>{format(netAmount, { decimals: 2, convert: false })}</span>
            </div>
            <p className="text-foreground-muted text-[11px] leading-relaxed">
              {modalT.info.timing}
            </p>
          </Card>

          <Card
            variant="secondary"
            size="sm"
            className="text-foreground-muted flex items-start gap-3 text-xs leading-relaxed"
          >
            <ShieldCheck className="text-status-success mt-0.5 size-4 shrink-0" />
            <span>{modalT.securityNote}</span>
          </Card>

          {(serverError || Object.keys(errors).length > 0) && (
            <div className="bg-status-danger-muted rounded-ui-sm text-danger px-3 py-2 text-sm font-medium">
              {serverError || modalT.validation.checkFields}
            </div>
          )}
        </div>
      </BaseModal>
    </form>
  );
};
