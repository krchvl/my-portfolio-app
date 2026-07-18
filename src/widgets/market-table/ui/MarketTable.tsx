import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Star, TrendingUp, Search } from 'lucide-react';
import { AssetAvatar } from '@/entities/asset';
import { formatPercent } from '@/shared/lib/format';
import { useGetMarketAssetsQuery, useToggleFavoriteMutation } from '@/entities/asset';
import {
  Card,
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/shared/ui/layout';
import { Skeleton, ErrorState, EmptyState } from '@/shared/ui/feedback';
import { Button, Input } from '@/shared/ui/controls';
import { LayoutGrid, List } from 'lucide-react';
import { MiniSparkLine } from '@/shared/ui/data-display';
import cn from '@/shared/lib/clsx';
import { isCustomError } from '@/shared/lib/api';
import useDebounce from '@/shared/lib/hooks/use-debounce';
import Pagination from '@/features/pagination';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

type ViewMode = 'grid' | 'list';

const PER_PAGE = 6;

interface MarketTableProps {
  onAssetClick?: (assetId: string) => void;
}

export default function MarketTable({ onAssetClick }: MarketTableProps) {
  const { t } = useLang();
  const { format } = useCurrency();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchParams, setSearchParams] = useSearchParams();
  const [inputValue, setInputValue] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(inputValue, 300);

  const activeTab = searchParams.get('tab') || 'all';
  const currentPage = Number(searchParams.get('page')) || 1;

  const filterTabs = [
    { id: 'all', label: t.markets?.tabs?.all || 'Все' },
    { id: 'favorite', label: t.markets?.tabs?.favorites || 'Избранное' },
    { id: 'shares', label: t.markets?.tabs?.stocks || 'Акции' },
    { id: 'etf', label: t.markets?.tabs?.etf || 'ETF' },
    { id: 'bonds', label: t.markets?.tabs?.bonds || 'Облигации' },
    { id: 'currency', label: t.markets?.tabs?.currency || 'Валюта' },
  ];

  const queryParams = {
    search: debouncedSearch || undefined,
    tab: activeTab,
    page: currentPage,
    limit: PER_PAGE,
  };

  const { data, isLoading, error, isFetching, refetch } = useGetMarketAssetsQuery(queryParams);
  const assets = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const [toggleFavorite] = useToggleFavoriteMutation();

  const isSearching = inputValue.trim() !== debouncedSearch.trim();
  const showSkeleton = isLoading || isFetching || isSearching;

  const errorMessage = isCustomError(error)
    ? error.error
    : t.shared?.unknownError || 'Произошла непредвиденная ошибка';

  useEffect(() => {
    const currentSearchInUrl = searchParams.get('search') || '';

    if (debouncedSearch.trim() !== currentSearchInUrl.trim()) {
      setSearchParams(
        (prev) => {
          if (debouncedSearch.trim()) {
            prev.set('search', debouncedSearch);
          } else {
            prev.delete('search');
          }
          prev.set('page', '1');
          return prev;
        },
        { replace: true },
      );
    }
  }, [debouncedSearch, searchParams, setSearchParams]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleTabChange = (nextTab: string) => {
    setSearchParams(
      (prev) => {
        if (nextTab && nextTab !== 'all') {
          prev.set('tab', nextTab);
        } else {
          prev.delete('tab');
        }
        prev.set('page', '1');
        return prev;
      },
      { replace: true },
    );
  };

  const handlePageChange = (page: number) => {
    setSearchParams((prev) => {
      prev.set('page', String(page));
      return prev;
    });
  };

  const handleFavoriteClick = (e: React.MouseEvent, assetId: string) => {
    e.stopPropagation();
    toggleFavorite(assetId);
  };

  const renderContent = () => {
    if (showSkeleton) {
      return <Skeleton className="rounded-ui h-64 w-full" />;
    }

    if (error) {
      return (
        <Card
          variant="raised"
          size="md"
          className="flex min-h-36 w-full items-start justify-between"
        >
          <ErrorState description={errorMessage} onRetry={refetch} />
        </Card>
      );
    }

    if (assets.length === 0) {
      return (
        <EmptyState
          icon={<TrendingUp className="size-8" />}
          title={t.markets?.emptyTitle || 'Активы не найдены'}
          description={
            inputValue.trim()
              ? t.markets?.searchEmptyDesc || 'Попробуйте изменить поисковый запрос'
              : activeTab === 'favorite'
                ? t.markets?.emptyFavoritesDesc ||
                  'Добавьте интересующие вас инструменты в избранное для быстрого доступа'
                : t.markets?.categoryEmptyDesc ||
                  'В данной категории рынка пока нет доступных инструментов'
          }
        />
      );
    }

    return (
      <div className="flex flex-col gap-y-4">
        <div className="block w-full space-y-3 md:hidden">
          {assets.map((asset) => {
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
              >
                <div className="flex items-center gap-3">
                  <Button
                    variant="transparent"
                    size="sm"
                    className="h-auto w-auto p-0"
                    onClick={(e) => handleFavoriteClick(e, asset.id)}
                  >
                    <Star
                      className={cn(
                        'size-5 transition-colors',
                        asset.isFavorite
                          ? 'fill-primary text-primary'
                          : 'text-foreground-secondary/80',
                      )}
                    />
                  </Button>
                  <AssetAvatar
                    category={asset.category}
                    name={asset.name}
                    src={asset.iconUrl}
                    invertOnDark={asset.invertOnDark}
                    alt={asset.name}
                    size="sm"
                  />
                  <div className="flex flex-col">
                    <span className="text-body leading-tight font-semibold">{asset.name}</span>
                    <span className="text-foreground-secondary mt-0.5 text-xs">{asset.ticker}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-y-0.5">
                  <span className="text-foreground text-body leading-tight font-bold">
                    {format(asset.currentPrice)}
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
                    <TableHead className="w-10 pb-3"></TableHead>
                    <TableHead className="h-auto pb-3 text-left">
                      {t.markets?.table?.instrument || 'Инструмент'}
                    </TableHead>
                    <TableHead className="h-auto pb-3">
                      {t.markets?.table?.price || 'Цена'}
                    </TableHead>
                    <TableHead className="h-auto">
                      {t.markets?.table?.change || 'Изменение'}
                    </TableHead>
                    <TableHead className="h-auto pr-6 pb-3">
                      {t.markets?.table?.chart || 'График'}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assets.map((asset) => {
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
                      >
                        <TableCell className="p-0 py-3.5 pl-4 align-middle">
                          <Button
                            variant="transparent"
                            size="sm"
                            className="h-auto w-auto p-0 hover:bg-transparent"
                            onClick={(e) => handleFavoriteClick(e, asset.id)}
                          >
                            <Star
                              className={cn(
                                'size-4 transition-colors',
                                asset.isFavorite
                                  ? 'fill-primary text-primary'
                                  : 'text-foreground-secondary/80',
                              )}
                            />
                          </Button>
                        </TableCell>

                        <TableCell className="py-3.5 text-left align-middle">
                          <div className="flex items-center gap-3.5">
                            <AssetAvatar
                              category={asset.category}
                              name={asset.name}
                              src={asset.iconUrl}
                              invertOnDark={asset.invertOnDark}
                              alt={asset.name}
                            />
                            <div className="flex flex-col">
                              <span className="text-foreground font-medium">{asset.name}</span>
                              <span className="text-foreground-secondary text-xs uppercase">
                                {asset.ticker}
                              </span>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="py-3.5 align-middle font-semibold">
                          {format(asset.currentPrice)}
                        </TableCell>

                        <TableCell
                          className={cn(
                            'py-3.5 align-middle font-medium',
                            isPositive ? 'text-success' : 'text-danger',
                          )}
                        >
                          {formatPercent(asset.changePercent)}
                        </TableCell>

                        <TableCell className="py-2 pr-6 text-right align-middle">
                          <div className="mx-auto h-10 w-full">
                            <MiniSparkLine points={asset.sparklineData} isPositive={isPositive} />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <div className="md:grid-layout-3 grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
              {assets.map((asset) => {
                const isPositive = asset.changePercent >= 0;

                return (
                  <Card
                    key={asset.id}
                    variant="raised"
                    size="md"
                    className={cn(
                      'relative flex flex-col gap-4',
                      onAssetClick && 'hover:border-border-hover cursor-pointer transition-all',
                    )}
                    onClick={() => onAssetClick?.(asset.id)}
                  >
                    <div className="relative flex w-full items-start justify-between">
                      <div className="flex items-center gap-3">
                        <AssetAvatar
                          category={asset.category}
                          name={asset.name}
                          src={asset.iconUrl}
                          invertOnDark={asset.invertOnDark}
                          alt={asset.name}
                          size="md"
                        />
                        <div className="flex flex-col">
                          <span className="text-foreground text-body font-semibold">
                            {asset.name}
                          </span>
                          <span className="text-foreground-secondary text-xs uppercase">
                            {asset.ticker}
                          </span>
                        </div>
                      </div>

                      <Button
                        variant="transparent"
                        size="sm"
                        className="absolute top-1/2 -right-1 h-auto w-auto -translate-y-1/2 p-0 hover:bg-transparent"
                        onClick={(e) => handleFavoriteClick(e, asset.id)}
                      >
                        <Star
                          className={cn(
                            'size-4 transition-colors',
                            asset.isFavorite
                              ? 'fill-primary text-primary'
                              : 'text-foreground-secondary/80',
                          )}
                        />
                      </Button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="relative -top-1 flex flex-col">
                        <span className="text-foreground text-lg font-bold">
                          {format(asset.currentPrice)}
                        </span>
                        <span
                          className={cn(
                            'mt-0.5 text-xs font-medium',
                            isPositive ? 'text-success' : 'text-danger',
                          )}
                        >
                          {formatPercent(asset.changePercent)}
                        </span>
                      </div>

                      <div className="h-12 w-24">
                        <MiniSparkLine points={asset.sparklineData} isPositive={isPositive} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {totalCount > PER_PAGE && (
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            perPage={PER_PAGE}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <TabsList
            label={t.markets?.tabs.title || 'Категории рынка'}
            className="border-border/50 w-full md:mx-auto md:w-fit lg:mx-0"
          >
            {filterTabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="snap-mini">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="flex items-center gap-3">
            <div className="flex w-full items-center gap-3 lg:max-w-xs lg:flex-1">
              <Input
                variant="default"
                size="md"
                placeholder={t.markets?.searchPlaceholder || 'Поиск инструмента или тикера...'}
                value={inputValue}
                onChange={handleSearchChange}
                leftIcon={<Search className="size-4" />}
              />
            </div>

            <div className="border-border/50 rounded-ui hidden shrink-0 gap-x-2 border md:flex">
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
        </div>

        {filterTabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="mt-5">
            {activeTab === tab.id && renderContent()}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
