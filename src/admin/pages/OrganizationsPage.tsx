import OrgTable from '../components/OrgTable';
import { PageHeader, WakingBanner } from '../components/ui';

export default function OrganizationsPage() {
  return (
    <div>
      <PageHeader title="Organizations" sub="Schools, churches and companies on Mispar." />
      <WakingBanner />
      <OrgTable />
    </div>
  );
}
