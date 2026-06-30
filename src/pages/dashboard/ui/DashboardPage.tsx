import AccountCards from '@/widgets/account-cards';
import PortfolioChart from '@/widgets/portfolio-chart';
import AssetDistribution from '@/widgets/asset-distribution';
import LatestOperations from '@/widgets/latest-operations';
import DailyChanges from '@/widgets/daily-changes';

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 p-4 md:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-foreground text-2xl font-bold tracking-tight md:text-3xl">Дашборд</h1>
        <p className="text-foreground-muted text-sm">Обзор вашего портфеля и активов</p>
      </div>

      <AccountCards />

      <div className="grid-layout-12">
        <div className="w-full min-w-0 lg:col-span-7">
          <PortfolioChart />
        </div>
        <div className="h-full w-full min-w-0 lg:col-span-5">
          <AssetDistribution />
        </div>
      </div>

      <div className="grid-layout-12 items-start">
        <div className="w-full min-w-0 lg:col-span-9">
          <LatestOperations />
        </div>
        <div className="w-full min-w-0 lg:col-span-3">
          <DailyChanges />
        </div>
      </div>
    </div>
  );
}
