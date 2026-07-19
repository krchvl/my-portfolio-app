import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MoveLeft } from 'lucide-react';

import {
  useGetAssetDetailsQuery,
  useGetAssetHistoryQuery,
  useToggleFavoriteMutation,
  type ChartPeriod,
} from '@/entities/asset';

import { Button } from '@/shared/ui/controls';
import { BaseLineChart } from '@/shared/ui/data-display';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { isCustomError } from '@/shared/lib/api';

import { AssetInfo } from './AssetInfo';
import { AssetPositionDetails } from './AssetPositionDetails';
import { AssetInfoFooter } from './AssetInfoFooter';
import { TradeAssetModal } from '@/features/trade-asset';
import { useLang } from '@/shared/lib/localization';
import { Card } from '@/shared/ui/layout';

export function AssetDetailsPage() {
  const { t } = useLang();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [period, setPeriod] = useState<ChartPeriod>('1Д');

  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [tab, setTab] = useState<'buy' | 'sell' | undefined>(undefined);

  const assetId = id ?? '';

  const {
    data: asset,
    isLoading: isAssetLoading,
    error: assetError,
    refetch: refetchAsset,
  } = useGetAssetDetailsQuery(assetId);

  const {
    data: history = [],
    isLoading: isHistoryLoading,
    isFetching: isHistoryFetching,
    error: historyError,
    refetch: refetchHistory,
  } = useGetAssetHistoryQuery({ assetId, period });

  const [toggleFavorite] = useToggleFavoriteMutation();

  if (isAssetLoading) {
    return (
      <div className="animate-pulse space-y-8 p-8 md:p-6">
        <div>
          <Skeleton className="rounded-ui h-10 w-24" />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3.5">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-10 w-10 rounded-full" />
              </div>
              <Skeleton className="h-5 w-20" />
            </div>
          </div>

          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-5 w-44" />
            </div>

            <div className="hidden items-center gap-2.5 md:flex">
              <Skeleton className="rounded-ui h-10 w-28.5" />
              <Skeleton className="rounded-ui h-10 w-28.5" />
            </div>
          </div>

          <div className="flex w-full items-center gap-2.5 md:hidden">
            <Skeleton className="rounded-ui h-10 flex-1" />
            <Skeleton className="rounded-ui h-10 flex-1" />
          </div>
        </div>

        <div className="grid-layout-12 items-start">
          <div className="space-y-6 lg:col-span-8">
            <Skeleton className="h-100 w-full rounded-xl" />
          </div>
          <div className="col-span-4 w-full">
            <Skeleton className="h-85 w-full rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <Skeleton className="h-45 w-full rounded-xl" />
          <Skeleton className="h-45 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (assetError || !asset) {
    const assetErrorMessage = isCustomError(assetError) ? assetError.error : t.shared.unknownError;

    return (
      <div className="space-y-6 p-4">
        <Button variant="transparent" onClick={() => navigate(-1)} className="gap-2">
          <MoveLeft size={16} />
          <span>{t?.shared?.form?.back}</span>
        </Button>
        <Card
          variant="raised"
          size="md"
          className="flex min-h-36 w-full items-start justify-between"
        >
          <ErrorState description={assetErrorMessage} onRetry={refetchAsset} />
        </Card>
      </div>
    );
  }

  const historyErrorMessage = isCustomError(historyError) ? historyError.error : null;

  return (
    <>
      <div className="space-y-8 p-8 md:p-6">
        <div>
          <Button
            variant="transparent"
            onClick={() => navigate(-1)}
            className="-left-5 gap-2 sm:inset-0"
          >
            <MoveLeft size={16} />
            <span>{t?.shared?.form?.back}</span>
          </Button>
        </div>

        <AssetInfo
          onBuy={() => {
            setTab('buy');
            setIsTradeOpen(true);
          }}
          onSell={() => {
            setTab('sell');
            setIsTradeOpen(true);
          }}
          asset={asset}
          onFavoriteToggle={() => toggleFavorite(asset.id)}
        />

        <div className="grid-layout-12">
          <div className="col-span-12 space-y-6 lg:col-span-8">
            <BaseLineChart
              title={`Цена ${asset.ticker}`}
              value={asset.currentPrice}
              changePercent={asset.changePercent}
              period={period}
              onPeriodChange={setPeriod}
              points={history}
              isLoading={isHistoryLoading}
              isFetching={isHistoryFetching}
              error={historyErrorMessage}
              onRetry={refetchHistory}
            />
          </div>

          <AssetPositionDetails asset={asset} className="col-span-12 w-full lg:col-span-4" />
        </div>

        <AssetInfoFooter asset={asset} />
      </div>
      <TradeAssetModal
        asset={asset}
        open={isTradeOpen}
        onOpenChange={setIsTradeOpen}
        initialType={tab}
      />
    </>
  );
}
