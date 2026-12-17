import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button, PageHeader, QueryState, StatusBadge, TableCard } from '@/components/ui';
import { useGetPurchaseOrdersQuery } from '@/store/portalApi';
import { selectCompany } from '@/store/slices/authSlice';
import { currency, formatDate, uniqueStatuses } from '@/utils/format';
import useTable from '@/hooks/useTable';

const SEARCH_KEYS = ['name', 'vendor', 'projectName', 'status'];
const columns = [
  { key: 'name', header: 'Name', render: (r) => <Link to={`/purchase-orders/${r.id}`} className="link font-semibold">{r.name}</Link> },
  { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  { key: 'totalAmount', header: 'Total', align: 'right', render: (r) => currency(r.totalAmount) },
  { key: 'paidAmount', header: 'Paid Amount', align: 'right', render: (r) => currency(r.paidAmount) },
  { key: 'vendor', header: 'Vendor' },
  { key: 'projectName', header: 'Project' },
  { key: 'createdDate', header: 'Date', render: (r) => formatDate(r.createdDate) },
];

export default function PurchaseOrders() {
  const query = useGetPurchaseOrdersQuery('all');
  const items = query.data?.items ?? [];
  const company = useSelector(selectCompany);
  const table = useTable(items, { searchKeys: SEARCH_KEYS });

  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title="Purchase Orders" count={query.data?.count} subtitle={`Purchase orders issued to ${company?.name ?? 'you'}`} backTo="/dashboard"
        actions={<Button variant="outline" size="sm" className="h-9" to="/invoices">View Invoices</Button>} />
      <QueryState query={query}>
        <TableCard table={table} columns={columns} statuses={uniqueStatuses(items)} emptyText="No purchase orders found." />
      </QueryState>
    </div>
  );
}
