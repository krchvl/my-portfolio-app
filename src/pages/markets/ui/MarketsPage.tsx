import { PageSection } from '@/shared/ui/layout';
import MarketTable from '@/widgets/market-table';
import { useNavigate } from 'react-router-dom';

export default function MarketsPage() {
  const navigate = useNavigate();
  const handleAssetClick = (id: string) => navigate(`/portfolio/${id}`);

  return (
    <PageSection title="Рынки" description="Обзор рынков и котировок">
      <MarketTable onAssetClick={handleAssetClick} />
    </PageSection>
  );
}
