import SearchInput from './SearchInput';
import DataTable from './DataTable';
import Pagination from './Pagination';

/** Card with search + status filter + table + pagination (used by POs, Invoices, Bids, Projects). */
export default function TableCard({ table, columns, statuses = [], emptyText }) {
  const { query, setQuery, status, setStatus, pageRows, filtered, page, setPage, totalPages, pageSize } = table;
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <SearchInput className="w-full max-w-xs" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
        {statuses.length > 0 && <select className="field h-[38px] w-auto py-0 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>}
        <span className="ml-auto text-sm text-muted">{filtered.length} results</span>
      </div>
      <DataTable columns={columns} rows={pageRows} emptyText={emptyText} />
      <Pagination page={page} totalPages={totalPages} total={filtered.length} pageSize={pageSize} onChange={setPage} />
    </div>
  );
}
