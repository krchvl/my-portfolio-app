import { AccountCards } from '@/widgets/account-cards';
import PortfolioChart from './PortfolioChart';
import AssetDistribution from '@/widgets/asset-distribution';
import LatestOperations from '@/widgets/latest-operations';
import DailyChanges from '@/widgets/daily-changes';
import { PageSection } from '@/shared/ui/layout';
import { useLang } from '@/shared/lib/localization';

export default function DashboardPage() {
  const { t } = useLang();

  return (
    <PageSection title={t.dashboard.title} description={t.dashboard.description}>
      <div className="flex w-full flex-col gap-6 lg:flex-row">
        <AccountCards />
      </div>

      <div className="grid-layout-12 gap-6">
        <div className="col-span-12 w-full min-w-0 lg:col-span-8 xl:col-span-7">
          <PortfolioChart />
        </div>
        <div className="col-span-12 h-full w-full min-w-0 lg:col-span-4 xl:col-span-5">
          <AssetDistribution />
        </div>
      </div>

      <div className="grid-layout-12 mt-6 items-start gap-6">
        <div className="col-span-12 w-full min-w-0 lg:col-span-8 xl:col-span-9">
          <LatestOperations />
        </div>
        <div className="col-span-12 w-full min-w-0 lg:col-span-4 xl:col-span-3">
          <DailyChanges />
        </div>
      </div>
    </PageSection>
  );
}
