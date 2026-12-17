/**
 * Brown-header table used on every list page.
 * columns: [{ key, header, align?: 'left'|'right', render?: (row) => node, className? }]
 */
export default function DataTable({ columns, rows, rowKey = 'id', emptyText = 'No results found.', compact = false }) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left text-sm ${compact ? '' : 'min-w-[640px]'}`}>
        <thead>
          <tr className="bg-brand-600 text-white">
            {columns.map((c) => (
              <th key={c.key} className={`whitespace-nowrap ${compact ? 'px-3' : 'px-4'} py-3 text-[13px] font-semibold ${c.align === 'right' ? 'text-right' : ''}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-muted">{emptyText}</td></tr>
          )}
          {rows.map((row, i) => (
            <tr key={`${row[rowKey] ?? 'row'}-${i}`} className="border-b border-line last:border-0 hover:bg-brand-50/60">
              {columns.map((c) => (
                <td key={c.key} className={`whitespace-nowrap ${compact ? 'px-3' : 'px-4'} py-3.5 text-ink ${c.align === 'right' ? 'text-right' : ''} ${c.className ?? ''}`}>
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
