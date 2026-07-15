import { useLang } from '@/shared/lib/localization';
import { PageSection } from '@/shared/ui/layout';
import CompanyReports from '@/widgets/company-reports';
import MarketIndicators from '@/widgets/market-indicators';
import MarketLeaders from '@/widgets/market-leaders';
import MarketNews from '@/widgets/market-news';
import MarketSentiment from '@/widgets/market-sentiment';

export default function AnalyticsPage() {
  const { t } = useLang();

  return (
    <PageSection title={t.analytics.title} description={t.analytics.description}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 xl:items-stretch">
          <div className="w-full min-w-0 lg:col-span-12 xl:col-span-4">
            <MarketSentiment />
          </div>
          <div className="w-full min-w-0 lg:col-span-6 xl:col-span-4">
            <MarketLeaders />
          </div>
          <div className="w-full min-w-0 lg:col-span-6 xl:col-span-4">
            <CompanyReports />
          </div>
        </div>

        <div className="w-full min-w-0">
          <MarketNews />
        </div>

        <div className="w-full min-w-0">
          <MarketIndicators />
        </div>
      </div>
    </PageSection>
  );
}
