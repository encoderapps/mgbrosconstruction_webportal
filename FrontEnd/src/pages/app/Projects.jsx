import { PageHeader, QueryState, StatusBadge, TableCard } from '@/components/ui';
import { useGetProjectsQuery } from '@/store/portalApi';
import { currency, formatDate, uniqueStatuses } from '@/utils/format';
import useTable from '@/hooks/useTable';

const columns = [
  { key: 'name', header: 'Project', render: (r) => <span className="font-semibold text-link">{r.name}</span> },
  { key: 'address', header: 'Address', render: (r) => r.address || '—' },
  { key: 'type', header: 'Type', render: (r) => r.type || '—' },
  { key: 'startDate', header: 'Start Date', render: (r) => formatDate(r.startDate) },
  { key: 'finishDate', header: 'Finish Date', render: (r) => formatDate(r.finishDate) },
  { key: 'estimatedBudget', header: 'Budget', align: 'right', render: (r) => currency(r.estimatedBudget) },
  { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
];

export default function Projects() {
  const query = useGetProjectsQuery();
  const items = query.data?.items ?? [];
  const table = useTable(items, { searchKeys: ['name', 'address', 'type', 'status'] });
  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title="Projects" count={query.data?.count} subtitle="Projects you are assigned to" backTo="/dashboard" />
      <QueryState query={query}>
        <TableCard table={table} columns={columns} statuses={uniqueStatuses(items)} emptyText="No projects found." />
      </QueryState>
    </div>
  );
}
