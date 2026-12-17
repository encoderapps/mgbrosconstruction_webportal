import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, total, pageSize, onChange }) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const btn = 'grid h-8 min-w-8 place-items-center rounded-md border border-line px-2 text-sm disabled:opacity-40';
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3.5">
      <span className="text-sm text-muted">Showing {from}–{to} of {total}</span>
      <div className="flex items-center gap-1.5">
        <button className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={14} /></button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`${btn} ${n === page ? 'border-brand-600 bg-brand-600 text-white' : 'bg-white text-ink hover:bg-brand-50'}`}
          >
            {n}
          </button>
        ))}
        <button className={btn} disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={14} /></button>
      </div>
    </div>
  );
}
