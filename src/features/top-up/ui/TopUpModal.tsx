import { useMemo, useState } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IMaskInput } from 'react-imask';
import { Dialog, DialogContent, BaseModal } from '@/shared/ui/overlays';
import { Button, Checkbox, Input } from '@/shared/ui/controls';
import { Card, Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/layout';
import { ShieldCheck, CreditCard, HelpCircle } from 'lucide-react';
import { useGetAccountsQuery, useTopUpAccountMutation } from '@/entities/account';
import { isCustomError } from '@/shared/lib/api';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';
import { topUpSchema, type TopUpFormValues } from '../model/filterSchema';

interface TopUpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TopUpModal = ({ open, onOpenChange }: TopUpModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6">
        <TopUpForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

interface TopUpFormProps {
  onClose: () => void;
}

const TopUpForm = ({ onClose }: TopUpFormProps) => {
  const { notify, notifyError } = useNotify();
  const { t } = useLang();
  const { symbol, format, toBaseCurrency } = useCurrency();

  const modalT = t.portfolio.topUpModal;

  const { data: accounts, isLoading: isAccountsLoading } = useGetAccountsQuery();
  const [topUpAccount, { isLoading: isSubmitting }] = useTopUpAccountMutation();

  const [activeTab, setActiveTab] = useState<'card' | 'sbp' | 'accountNumber'>('card');
  const [serverError, setServerError] = useState<string | null>(null);

  const defaultAccountId = accounts?.[0]?.id ?? '';

  const schema = useMemo(() => topUpSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<TopUpFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      method: 'card',
      accountId: defaultAccountId,
      amount: 10000,
      cardNumber: '',
      expiry: '',
      cvc: '',
      saveCard: false,
    },
  });

  const amountValue = useWatch({
    control,
    name: 'amount',
    defaultValue: 10000,
  });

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

  const onSubmit = async (values: TopUpFormValues) => {
    setServerError(null);
    const amountInBase = toBaseCurrency(values.amount);
    try {
      await topUpAccount({
        ...values,
        amount: amountInBase,
      }).unwrap();
      notify({
        title: modalT.notifications.successTitle,
        description: modalT.notifications.successDesc.replace(
          '{amount}',
          format(values.amount, { decimals: 0, convert: false }),
        ),
        category: 'portfolio',
      });
      onClose();
    } catch (err: unknown) {
      notifyError(modalT.notifications.errorTitle, modalT.notifications.errorDesc);
      const msg = isCustomError(err) ? err.error : t.shared?.unknownError;
      setServerError(msg);
    }
  };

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
        disabled={isAccountsLoading}
        className="w-1/2 font-semibold"
      >
        {modalT.buttons.submit}
      </Button>
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <BaseModal
        title={modalT.title}
        description={modalT.description}
        onClose={onClose}
        footer={renderFooter()}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-caption text-foreground-secondary font-medium tracking-wider uppercase">
              {modalT.labels.method}
            </label>
            <Tabs value={activeTab} onValueChange={handleTabChange}>
              <TabsList label={modalT.labels.method} className="w-full justify-between">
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
                        value={value}
                        onAccept={(unmaskedValue: string) => onChange(unmaskedValue)}
                        placeholder={modalT.placeholders.cardNumber}
                        rightIcon={<CreditCard className="size-4" />}
                        error={'cardNumber' in errors}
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
                          value={value}
                          onAccept={(unmaskedValue: string) => onChange(unmaskedValue)}
                          placeholder={modalT.placeholders.expiry}
                          error={'expiry' in errors}
                        />
                      )}
                    />

                    <Input
                      {...register('cvc')}
                      type="password"
                      maxLength={3}
                      placeholder={modalT.placeholders.cvc}
                      rightIcon={<HelpCircle className="size-4 cursor-pointer" />}
                      error={'cvc' in errors}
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

              <TabsContent value="sbp" className="mt-3">
                <Card
                  variant="secondary"
                  size="sm"
                  className="text-foreground-muted text-center text-xs"
                >
                  {modalT.tabDescriptions.sbp}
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
              error={!!errors.amount}
              className="text-base font-medium"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[50, 500, 1000, 2500].map((preset) => (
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
          </div>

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
