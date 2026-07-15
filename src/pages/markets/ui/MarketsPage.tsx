import { useLang } from '@/shared/lib/localization';
import { PageSection } from '@/shared/ui/layout';
import MarketTable from '@/widgets/market-table';
import { useNavigate } from 'react-router-dom';

export default function MarketsPage() {
  const navigate = useNavigate();
  const handleAssetClick = (id: string) => navigate(`/portfolio/${id}`);
  const { t } = useLang();

  return (
    <PageSection title={t.markets.title} description={t.markets.description}>
      <MarketTable onAssetClick={handleAssetClick} />
    </PageSection>
  );
}
