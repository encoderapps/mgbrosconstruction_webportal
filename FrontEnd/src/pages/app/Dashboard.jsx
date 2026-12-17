import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Mail, Phone, ShoppingBag, ClipboardCheck, BriefcaseBusiness, FileText, User, Folder, Lock, TriangleAlert } from 'lucide-react';
import { Avatar, Button, DataTable, IconCircle, QueryState, StatusBadge } from '@/components/ui';
import { selectCompany } from '@/store/slices/authSlice';
import { useGetPurchaseOrdersQuery, useGetInvoicesQuery, useGetBidsQuery, useGetProjectsQuery, useGetContactsQuery } from '@/store/portalApi';
import useCompliance from '@/hooks/useCompliance';
import { currency } from '@/utils/format';
import { fullName } from '@/utils/format';

function Panel({ icon, title, count, action, children }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <IconCircle icon={icon} size={34} />
        <h2 className="text-[17px] font-semibold">
          {title} {count != null && <span className="text-sm font-normal text-muted">({count})</span>}
        </h2>
        {action && <span className="ml-auto">{action}</span>}
      </div>
      {children}
    </section>
  );
}

const LockedBody = () => (
  <div className="flex flex-col items-center gap-2 py-12 text-muted">
    <Lock size={26} strokeWidth={1.6} className="text-brand-500" />
    Locked until your documents are current
  </div>
);

export default function Dashboard() {
  const company = useSelector(selectCompany);
  const navigate = useNavigate();
  const { locked, message, documents, query: docsQuery } = useCompliance();
  const skip = { skip: locked || docsQuery.isLoading };

  const pos = useGetPurchaseOrdersQuery('home', skip);
  const invoices = useGetInvoicesQuery('recent', skip);
  const bids = useGetBidsQuery(undefined, skip);
  const projects = useGetProjectsQuery(undefined, skip);
  const contacts = useGetContactsQuery();

  const STAT_CARDS = [
    { icon: ShoppingBag, value: pos.data?.count, label: 'Purchase Orders', to: '/purchase-orders' },
    { icon: ClipboardCheck, value: bids.data?.count, label: 'Bids', to: '/bids' },
    { icon: BriefcaseBusiness, value: projects.data?.count, label: 'Projects', to: '/projects' },
    { icon: FileText, value: invoices.data?.count, label: 'Invoices', to: '/invoices' },
  ];

  const poColumns = [
    { key: 'name', header: 'Name', render: (r) => <Link to={`/purchase-orders/${r.id}`} className="link font-semibold">{r.name}</Link> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'paidAmount', header: 'Paid Amount', align: 'right', render: (r) => currency(r.paidAmount) },
    { key: 'projectName', header: 'Project' },
  ];
  const invColumns = [
    { key: 'invoiceNumber', header: 'Invoice #', render: (r) => <span className="font-semibold">{r.invoiceNumber || '—'}</span> },
    { key: 'vendorInvoiceNumber', header: 'Vendor #' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'amount', header: 'Amount', align: 'right', render: (r) => currency(r.amount) },
  ];

  const viewAll = (to) => <Link to={to} className="link text-sm font-semibold">View All</Link>;

  return (
    <div className="mx-auto max-w-[1180px]">
      <h1 className="text-[26px] font-bold">Welcome back</h1>
      <p className="mb-6 text-sm text-muted">Here's what's happening with your MG Bros work today.</p>

      <section className="card mb-5 flex flex-wrap items-center gap-5 px-6 py-5">
        <Avatar name={company?.name || 'MG'} size={60} variant="soft" className="rounded-xl" />
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">{company?.name || 'Your company'}</h2>
          <div className="mt-1.5 flex flex-wrap gap-x-7 gap-y-1 text-sm text-link">
            {company?.address && <span className="flex items-center gap-1.5"><MapPin size={15} />{company.address}</span>}
            {company?.email && <a href={`mailto:${company.email}`} className="flex items-center gap-1.5 hover:underline"><Mail size={15} />{company.email}</a>}
            {company?.phone && <a href={`tel:${company.phone}`} className="flex items-center gap-1.5 hover:underline"><Phone size={15} />{company.phone}</a>}
          </div>
        </div>
      </section>

      {locked && (
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-xl border border-danger-200 bg-danger-50 px-5 py-4 text-[15px] font-semibold text-danger-600">
          <TriangleAlert size={20} className="shrink-0" />
          <span className="flex-1">{message}</span>
          <Button variant="danger" size="sm" className="h-9" onClick={() => navigate('/documents')}>Upload Now</Button>
        </div>
      )}

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CARDS.map((s) => (
          <button key={s.label} disabled={locked} onClick={() => navigate(s.to)}
            className="card flex items-center gap-4 px-5 py-5 text-left transition enabled:hover:border-brand-300">
            <IconCircle icon={locked ? Lock : s.icon} />
            <div>
              {locked || s.value == null
                ? <div className="my-2 h-[3px] w-6 rounded bg-brand-400" />
                : <div className="text-[26px] font-bold leading-none">{s.value}</div>}
              <div className={`mt-1 text-sm ${locked ? 'text-brand-400' : 'text-muted'}`}>{s.label}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel icon={ShoppingBag} title="Purchase Orders" count={locked ? undefined : pos.data?.count} action={!locked && viewAll('/purchase-orders')}>
          {locked ? <LockedBody /> : (
            <QueryState query={pos} empty={pos.data?.items.length === 0} emptyText="No purchase orders yet.">
              <DataTable compact columns={poColumns} rows={pos.data?.items ?? []} />
            </QueryState>
          )}
        </Panel>
        <Panel icon={FileText} title="Invoices" count={locked ? undefined : invoices.data?.count} action={!locked && viewAll('/invoices')}>
          {locked ? <LockedBody /> : (
            <QueryState query={invoices} empty={invoices.data?.items.length === 0} emptyText="No invoices yet.">
              <DataTable compact columns={invColumns} rows={invoices.data?.items ?? []} />
            </QueryState>
          )}
        </Panel>

        <Panel icon={User} title="Contacts" count={contacts.data?.length} action={viewAll('/contacts')}>
          <QueryState query={contacts} empty={contacts.data?.length === 0} emptyText="No contacts yet.">
            <ul className="space-y-4 px-6 py-5">
              {(contacts.data ?? []).slice(0, 3).map((c) => (
                <li key={c.id}>
                  <Link to={`/contacts/${c.id}`} className="flex items-center gap-3">
                    <Avatar name={fullName(c)} size={38} />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">{fullName(c)}</div>
                      <div className="truncate text-xs text-muted">{c.email}</div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </QueryState>
        </Panel>

        <Panel icon={Folder} title="Documents" action={<Link to="/documents" className="link text-sm font-semibold">Manage</Link>}>
          <QueryState query={docsQuery}>
            <ul className="px-5 py-2">
              {documents.map((d) => (
                <li key={d.type} className="flex items-center justify-between border-b border-line py-3 last:border-0">
                  <span className="text-[15px]">{d.title}</span>
                  <StatusBadge status={d.status} />
                </li>
              ))}
            </ul>
          </QueryState>
        </Panel>
      </div>
    </div>
  );
}
