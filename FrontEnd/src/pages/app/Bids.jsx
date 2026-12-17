import { Link } from 'react-router-dom';
import { PageHeader, QueryState, StatusBadge, TableCard } from '@/components/ui';
import { useGetBidsQuery } from '@/store/portalApi';
import { currency, formatDate, uniqueStatuses } from '@/utils/format';
import useTable from '@/hooks/useTable';

const columns = [
  { key: 'bidNumber', header: 'Bid #', render: (r) => <Link to={`/bids/${r.id}`} className="link font-semibold">{r.bidNumber || 'Bid'}</Link> },
  { key: 'projectName', header: 'Project', render: (r) => r.projectName || '—' },
  { key: 'bidDate', header: 'Date', render: (r) => formatDate(r.bidDate) },
  { key: 'lineItems', header: 'Line Items', align: 'right', render: (r) => r.lineItems.length },
  { key: 'total', header: 'Bid Amount', align: 'right', render: (r) => currency(r.total) },
  { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
];

export default function Bids() {
  const query = useGetBidsQuery();
  const items = query.data?.items ?? [];
  const table = useTable(items, { searchKeys: ['bidNumber', 'projectName', 'status'] });
  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title="Bids" count={query.data?.count} subtitle="Bid invitations and submissions" backTo="/dashboard" />
      <QueryState query={query}>
        <TableCard table={table} columns={columns} statuses={uniqueStatuses(items)} emptyText="No bids found." />
      </QueryState>
    </div>
  );
}
