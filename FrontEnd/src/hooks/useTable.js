import { useMemo, useState, useEffect } from 'react';

/** Search + status filter + pagination for list pages. */
export default function useTable(items, { searchKeys = [], statusKey = 'status', pageSize = 10 } = {}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((row) => {
      if (status && row[statusKey] !== status) return false;
      if (!q) return true;
      return searchKeys.some((k) => String(row[k] ?? '').toLowerCase().includes(q));
    });
  }, [items, query, status, searchKeys, statusKey]);

  useEffect(() => setPage(1), [query, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return { query, setQuery, status, setStatus, page, setPage, totalPages, pageRows, filtered, pageSize };
}
