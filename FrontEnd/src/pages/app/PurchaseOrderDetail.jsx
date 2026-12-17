import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Download, MapPin, CircleAlert } from 'lucide-react';
import { Button, DataTable, PageHeader, QueryState, StatusBadge } from '@/components/ui';
import { useGetPurchaseOrderQuery, useGetPurchaseOrdersQuery } from '@/store/portalApi';
import { currency, currencyCents, formatDate } from '@/utils/format';
import { base64ToBlob, downloadBlob, isSigned } from '@/utils/salesforce';
import CreateInvoiceModal from './CreateInvoiceModal';

function Section({ title, children, count }) {
  return (
    <section className="card overflow-hidden">
      <h2 className="border-b border-line px-5 py-4 text-[17px] font-semibold">
        {title} {count != null && <span className="text-sm font-normal text-muted">({count})</span>}
      </h2>
      {children}
    </section>
  );
}

export default function PurchaseOrderDetail() {
  const { id } = useParams();
  const query = useGetPurchaseOrderQuery(id);
  const list = useGetPurchaseOrdersQuery('all');
  const listItem = list.data?.items.find((p) => p.id === id);
  const po = query.data;
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const signed = po && isSigned(po.status);

  const downloadSigned = () => downloadBlob(base64ToBlob(po.signedPdfBase64), `${po.name || 'Purchase Order'} - Signed.pdf`);

  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader
        title={po?.name || listItem?.name || 'Purchase Order'}
        breadcrumb="Purchase Orders / Details"
        subtitle={po?.project || listItem?.projectName}
        backTo="/purchase-orders"
        actions={po && (
          <>
            {po.signedPdfBase64 && <Button variant="outline" size="sm" className="h-9" icon={Download} onClick={downloadSigned}>Signed PDF</Button>}
            {signed && <Button size="sm" className="h-9" icon={Plus} onClick={() => setInvoiceOpen(true)}>Create Invoice</Button>}
          </>
        )}
      />
      <QueryState query={query}>
        {po && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Status', <StatusBadge key="s" status={po.status} />],
                ['Total Amount', currencyCents(po.totalAmount)],
                ['Paid Amount', currencyCents(listItem?.paidAmount ?? null)],
                ['PO Date', formatDate(listItem?.createdDate)],
              ].map(([label, value]) => (
                <div key={label} className="card px-5 py-4">
                  <div className="text-[13px] text-muted">{label}</div>
                  <div className="mt-1 text-lg font-semibold">{value}</div>
                </div>
              ))}
            </div>

            {(po.projectAddress || po.vendorSignedDate || po.contractorSignedDate) && (
              <div className="card flex flex-wrap gap-x-8 gap-y-2 px-5 py-4 text-sm">
                {po.projectAddress && <span className="flex items-center gap-1.5"><MapPin size={15} className="text-muted" /> {po.projectAddress}</span>}
                <span><span className="text-muted">Signed by you:</span> {po.vendorSignedDate ? formatDate(po.vendorSignedDate) : 'Not yet'}</span>
                <span><span className="text-muted">Signed by MG Bros:</span> {po.contractorSignedDate ? formatDate(po.contractorSignedDate) : 'Not yet'}</span>
              </div>
            )}

            <Section title="Line Items" count={po.lineItems.length}>
              <DataTable rowKey="id" emptyText="No line items." columns={[
                { key: 'category', header: 'Category' },
                { key: 'productOrService', header: 'Product / Service' },
                { key: 'description', header: 'Description', className: 'max-w-xs whitespace-normal!' },
                { key: 'quantity', header: 'Qty', align: 'right' },
                { key: 'unitPrice', header: 'Unit Price', align: 'right', render: (r) => currencyCents(r.unitPrice) },
                { key: 'amount', header: 'Amount', align: 'right', render: (r) => currencyCents(r.amount) },
              ]} rows={po.lineItems} />
            </Section>

            <div className="grid gap-5 lg:grid-cols-2">
              <Section title="Payment Terms" count={po.paymentTerms.length}>
                <DataTable compact rowKey="id" emptyText="No payment terms." columns={[
                  { key: 'percentage', header: '%', render: (r) => (r.percentage != null ? `${r.percentage}%` : '—') },
                  { key: 'description', header: 'Description', className: 'whitespace-normal!' },
                  { key: 'amount', header: 'Amount', align: 'right', render: (r) => currencyCents(r.amount) },
                ]} rows={po.paymentTerms} />
              </Section>

              <Section title="Change Orders" count={po.changeOrders.length}>
                {po.ledgerError && <p className="flex gap-2 px-5 py-3 text-[13px] text-danger-600"><CircleAlert size={15} /> {po.ledgerError}</p>}
                <DataTable compact rowKey="id" emptyText="No change orders." columns={[
                  { key: 'name', header: 'Change Order', render: (r) => <span className="font-semibold">{r.name || '—'}</span> },
                  { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
                  { key: 'amount', header: 'Amount', align: 'right', render: (r) => currencyCents(r.amount) },
                ]} rows={po.changeOrders} />
              </Section>
            </div>

            <Section title="Invoices" count={po.invoices.length}>
              <DataTable rowKey="id" emptyText={signed ? 'No invoices yet.' : 'Invoices can be added once this purchase order is signed.'} columns={[
                { key: 'name', header: 'Invoice #', render: (r) => <span className="font-semibold">{r.name || '—'}</span> },
                { key: 'vendorInvoiceNumber', header: 'Vendor Invoice #' },
                { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
                { key: 'projectName', header: 'Project' },
                { key: 'amount', header: 'Amount', align: 'right', render: (r) => currency(r.amount) },
              ]} rows={po.invoices} />
            </Section>
          </div>
        )}
      </QueryState>
      <CreateInvoiceModal open={invoiceOpen} defaultPoId={id} onClose={() => setInvoiceOpen(false)} />
    </div>
  );
}
