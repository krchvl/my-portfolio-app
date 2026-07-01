import { AccountCards } from '@/widgets/account-cards';
import PortfolioChart from '@/widgets/portfolio-chart';
import AssetDistribution from '@/widgets/asset-distribution';
import LatestOperations from '@/widgets/latest-operations';
import DailyChanges from '@/widgets/daily-changes';
import { PageSection } from '@/shared/ui/layout';

export default function DashboardPage() {
  return (
    <PageSection title="Дашборд" description="Обзор вашего портфеля и активов">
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
    </PageSection>
  );
}
