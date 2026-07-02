import { useMemo, useState } from 'react';
import { AssetAvatar, useGetPortfolioAssetsQuery } from '@/entities/asset';
import { formatCurrency, formatPercent } from '@/shared/lib/format';
import {
  Card,
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/shared/ui/layout';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/layout';
import { Button } from '@/shared/ui/controls';
import { Plus, LayoutGrid, List } from 'lucide-react';
import cn from '@/shared/lib/clsx';
import { Badge } from '@/shared/ui/data-display';
import isCustomError from '@/shared/lib/api';

type ViewMode = 'grid' | 'list';

const filterTabs = [
  { id: 'all', label: 'Все активы' },
  { id: 'shares', label: 'Акции' },
  { id: 'etf', label: 'ETF' },
  { id: 'bonds', label: 'Облигации' },
  { id: 'currency', label: 'Валюта' },
];

interface AssetTableProps {
  onAssetClick?: (assetId: string) => void;
}

export default function AssetTable({ onAssetClick }: AssetTableProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const { data: assets = [], isLoading, error, refetch } = useGetPortfolioAssetsQuery();

  const errorMessage = isCustomError(error) ? error.error : 'Произошла непредвиденная ошибка';

  const filteredAssets = useMemo(() => {
    if (activeTab === 'all') return assets;
    return assets.filter((asset) => asset.category === activeTab);
  }, [assets, activeTab]);

  if (isLoading) {
    return <Skeleton className="rounded-ui h-64 w-full" />;
  }

  if (error) {
    return <ErrorState description={errorMessage} onRetry={refetch} />;
  }

  const renderContent = () => {
    return (
      <>
        <div className="block w-full space-y-3 md:hidden">
          {filteredAssets.map((asset) => {
            const isPositive = asset.changePercent >= 0;

            return (
              <Card
                key={asset.id}
                variant="default"
                size="md"
                className={cn(
                  'border-border/40 flex w-full items-center justify-between gap-2 border',
                  onAssetClick && 'active:bg-surface-secondary/60 cursor-pointer transition-colors',
                )}
                onClick={() => onAssetClick?.(asset.id)}
                role={onAssetClick ? 'button' : undefined}
                tabIndex={onAssetClick ? 0 : undefined}
              >
                <div className="flex items-center gap-3">
                  <AssetAvatar
                    category={asset.category}
                    name={asset.name}
                    src={asset.iconUrl}
                    alt={asset.name}
                    size="sm"
                  />
                  <div className="flex flex-col">
                    <span className="text-body leading-tight font-semibold">{asset.name}</span>
                    <span className="text-foreground-secondary mt-0.5 text-xs">
                      {asset.amount.replace('.', '')} · {formatCurrency(asset.currentPrice)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-y-0.5">
                  <span className="text-foreground text-body leading-tight font-bold">
                    {formatCurrency(asset.totalValue)}
                  </span>
                  <span
                    className={cn(
                      'text-xs font-medium',
                      isPositive ? 'text-success' : 'text-danger',
                    )}
                  >
                    {formatPercent(asset.changePercent)}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="hidden w-full md:block">
          {viewMode === 'list' ? (
            <Card
              variant="default"
              size="none"
              className="border-border/50 w-full overflow-hidden border"
            >
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 border-b">
                    <TableHead className="h-auto pb-3 text-left">Актив</TableHead>
                    <TableHead className="h-auto pb-3">Количество</TableHead>
                    <TableHead className="h-auto pb-3">Средняя цена</TableHead>
                    <TableHead className="h-auto pb-3">Текущая цена</TableHead>
                    <TableHead className="h-auto pb-3 text-right">Стоимость</TableHead>
                    <TableHead className="h-auto pb-3 text-right">Изменение</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssets.map((asset) => {
                    const isPositive = asset.changePercent >= 0;

                    return (
                      <TableRow
                        key={asset.id}
                        className={cn(
                          'border-border/30 border-b last:border-0',
                          onAssetClick &&
                            'hover:bg-surface-secondary/40 cursor-pointer transition-colors',
                        )}
                        onClick={() => onAssetClick?.(asset.id)}
                        role={onAssetClick ? 'button' : undefined}
                        tabIndex={onAssetClick ? 0 : undefined}
                        onKeyDown={(e) => {
                          if (onAssetClick && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            onAssetClick(asset.id);
                          }
                        }}
                      >
                        <TableCell className="py-3.5 text-left align-middle">
                          <div className="flex items-center gap-3.5">
                            <AssetAvatar
                              category={asset.category}
                              name={asset.name}
                              src={asset.iconUrl}
                              alt={asset.name}
                            />
                            <span>{asset.name}</span>
                          </div>
                        </TableCell>

                        <TableCell className="py-3.5 align-middle">{asset.amount}</TableCell>

                        <TableCell className="py-3.5 align-middle">
                          {formatCurrency(asset.avgPrice)}
                        </TableCell>

                        <TableCell className="py-3.5 align-middle">
                          {formatCurrency(asset.currentPrice)}
                        </TableCell>

                        <TableCell className="py-3.5 text-right align-middle font-semibold">
                          {formatCurrency(asset.totalValue)}
                        </TableCell>

                        <TableCell className="py-3.5 text-right align-middle">
                          <span className={isPositive ? 'text-success' : 'text-danger'}>
                            {formatPercent(asset.changePercent)}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <div className="md:grid-layout-2 grid w-full grid-cols-1 gap-4">
              {filteredAssets.map((asset) => {
                const isPositive = asset.changePercent >= 0;

                return (
                  <Card
                    key={asset.id}
                    variant="raised"
                    size="md"
                    className={cn(
                      'flex flex-col gap-4',
                      onAssetClick && 'hover:border-border-hover cursor-pointer transition-all',
                    )}
                    onClick={() => onAssetClick?.(asset.id)}
                    role={onAssetClick ? 'button' : undefined}
                    tabIndex={onAssetClick ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (onAssetClick && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onAssetClick(asset.id);
                      }
                    }}
                  >
                    <div className="flex w-full items-start justify-between">
                      <div className="flex items-center gap-3">
                        <AssetAvatar
                          category={asset.category}
                          name={asset.name}
                          src={asset.iconUrl}
                          alt={asset.name}
                          size="md"
                        />
                        <div className="flex flex-col">
                          <span className="text-foreground text-body font-semibold">
                            {asset.name}
                          </span>
                          <span className="text-foreground-secondary text-body mt-0.5">
                            {asset.amount}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-y-2">
                        <span className="text-foreground text-body leading-tight font-bold">
                          {formatCurrency(asset.totalValue)}
                        </span>
                        <Badge variant={isPositive ? `success` : 'danger'} size="sm">
                          {formatPercent(asset.changePercent)}
                        </Badge>
                      </div>
                    </div>

                    <div className="border-border/40 text-foreground-secondary text-body flex items-center justify-between border-t pt-3">
                      <div className="flex flex-col gap-0.5">
                        <span>Средняя</span>
                        <span className="text-foreground font-medium">
                          {formatCurrency(asset.avgPrice)}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <span>Текущая</span>
                        <span className="text-foreground font-medium">
                          {formatCurrency(asset.currentPrice)}
                        </span>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList
            label="Категории активов"
            className="border-border/50 snap-x scrollbar-none justify-start overflow-x-auto whitespace-nowrap"
          >
            {filterTabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="snap-mini">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="border-border/50 rounded-ui hidden gap-x-2 border md:flex">
            <Button
              variant={viewMode === 'grid' ? 'primary' : 'transparent'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className={cn('size-10', viewMode !== 'grid' && 'text-foreground-secondary')}
            >
              <LayoutGrid className="size-5" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'transparent'}
              size="sm"
              onClick={() => setViewMode('list')}
              className={cn('size-10', viewMode !== 'list' && 'text-foreground-secondary')}
            >
              <List className="size-5" />
            </Button>
          </div>
        </div>

        {filterTabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="mt-5">
            {renderContent()}
          </TabsContent>
        ))}
      </Tabs>

      <div className="mt-2 flex justify-center">
        <Button variant="transparent" size="md" className="text-primary font-semibold">
          <Plus className="size-4" />
          Добавить актив
        </Button>
      </div>
    </div>
  );
}
