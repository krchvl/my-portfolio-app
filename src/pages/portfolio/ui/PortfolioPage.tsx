import { useLang } from '@/shared/lib/localization';
import { PageSection } from '@/shared/ui/layout';
import { AccountCards } from '@/widgets/account-cards';
import AssetTable from '@/widgets/asset-table';
import { useNavigate } from 'react-router-dom';

export default function PortfolioPage() {
  const navigate = useNavigate();
  const handleAssetClick = (id: string) => navigate(`/portfolio/${id}`);

  const { t } = useLang();

  return (
    <PageSection title={t.portfolio.title} description={t.portfolio.description}>
      <AccountCards
        title={t.portfolio.investmentAccount}
        showIcon={false}
        accountType="investment"
      />
      <AssetTable onAssetClick={handleAssetClick} />
    </PageSection>
  );
}
