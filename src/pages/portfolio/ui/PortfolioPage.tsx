import { PageSection } from '@/shared/ui/layout';
import { AccountCards } from '@/widgets/account-cards';
import AssetTable from '@/widgets/asset-table';

export default function PortfolioPage() {
  return (
    <PageSection title="Портфель" description="Ваши активы и их текущая стоимость">
      <AccountCards title="Общая стоимость" showIcon={false} accountType="investment" />
      <AssetTable />
    </PageSection>
  );
}
