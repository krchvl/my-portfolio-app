import { PageSection } from '@/shared/ui/layout';
import CompanyReports from '@/widgets/company-reports';
import MarketIndicators from '@/widgets/market-indicators';
import MarketLeaders from '@/widgets/market-leaders';
import MarketNews from '@/widgets/market-news';
import MarketSentiment from '@/widgets/market-sentiment';

export default function AnalyticsPage() {
  return (
    <PageSection title="Аналитика" description="Ключевые идеи и рыночные сигналы">
      <div className="space-y-4">
        <div className="grid-layout-12 items-stretch">
          <div className="w-full min-w-0 lg:col-span-4">
            <MarketSentiment />
          </div>
          <div className="w-full min-w-0 lg:col-span-4">
            <MarketLeaders />
          </div>
          <div className="w-full min-w-0 lg:col-span-4">
            <CompanyReports />
          </div>
        </div>

        <div className="grid-layout-12">
          <div className="w-full min-w-0 lg:col-span-12">
            <MarketNews />
          </div>
        </div>

        <div className="grid-layout-12">
          <div className="w-full min-w-0 lg:col-span-12">
            <MarketIndicators />
          </div>
        </div>
      </div>
    </PageSection>
  );
}
