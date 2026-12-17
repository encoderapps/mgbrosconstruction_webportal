import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button, PageHeader, QueryState, StatusBadge, TableCard } from '@/components/ui';
import { useGetInvoicesQuery } from '@/store/portalApi';
import { currency, uniqueStatuses } from '@/utils/format';
import useTable from '@/hooks/useTable';
import CreateInvoiceModal from './CreateInvoiceModal';

const SEARCH_KEYS = ['invoiceNumber', 'vendorInvoiceNumber', 'projectName', 'status'];
const columns = [
  { key: 'invoiceNumber', header: 'Invoice #', render: (r) => <span className="font-semibold">{r.invoiceNumber || '—'}</span> },
  { key: 'vendorInvoiceNumber', header: 'Vendor Invoice #', render: (r) => r.vendorInvoiceNumber || '—' },
  { key: 'projectName', header: 'Project', render: (r) => r.projectName || '—' },
  { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  { key: 'purchaseOrderId', header: 'Purchase Order', render: (r) => (r.purchaseOrderId ? <Link to={`/purchase-orders/${r.purchaseOrderId}`} className="link">View PO</Link> : '—') },
  { key: 'amount', header: 'Amount', align: 'right', render: (r) => currency(r.amount) },
];

export default function Invoices() {
  const query = useGetInvoicesQuery('all');
  const items = query.data?.items ?? [];
  const table = useTable(items, { searchKeys: SEARCH_KEYS });
  const [addOpen, setAddOpen] = useState(false);

  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title="Invoices" count={query.data?.count} subtitle="Track submitted invoices and payment status" backTo="/dashboard"
        actions={<>
          <Button variant="outline" size="sm" className="h-9" to="/purchase-orders">View POs</Button>
          <Button variant="soft" size="sm" className="h-9" icon={Plus} onClick={() => setAddOpen(true)}>Add Invoice</Button>
        </>} />
      <QueryState query={query}>
        <TableCard table={table} columns={columns} statuses={uniqueStatuses(items)} emptyText="No invoices found." />
      </QueryState>
      <CreateInvoiceModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}
