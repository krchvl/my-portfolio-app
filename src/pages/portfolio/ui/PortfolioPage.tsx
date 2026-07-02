import { PageSection } from '@/shared/ui/layout';
import { AccountCards } from '@/widgets/account-cards';
import AssetTable from '@/widgets/asset-table';
import { useNavigate } from 'react-router-dom';

export default function PortfolioPage() {
  const navigate = useNavigate();
  const handleAssetClick = (id: string) => navigate(`/portfolio/${id}`);

  return (
    <PageSection title="Портфель" description="Ваши активы и их текущая стоимость">
      <AccountCards title="Общая стоимость" showIcon={false} accountType="investment" />
      <AssetTable onAssetClick={handleAssetClick} />
    </PageSection>
  );
}
