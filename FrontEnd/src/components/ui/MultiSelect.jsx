import { useMemo, useRef, useState } from 'react';
import { ChevronDown, X, Check } from 'lucide-react';
import useClickOutside from '@/hooks/useClickOutside';

/** Searchable multi-select (chips + checkbox list). value: string[] */
export default function MultiSelect({ label, id, options = [], value = [], onChange, placeholder = 'Select…', error, loading }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  useClickOutside(ref, () => setOpen(false), open);

  const filtered = useMemo(
    () => options.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase())),
    [options, query],
  );
  const toggle = (o) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o]);

  return (
    <div ref={ref} className="relative">
      {label && <label htmlFor={id} className="label">{label}</label>}
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`field flex min-h-[46px] flex-wrap items-center gap-1.5 py-2 text-left ${error ? 'field-error' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {value.length === 0 && <span className="text-[#9a918b]">{loading ? 'Loading…' : placeholder}</span>}
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-full bg-brand-200 px-2.5 py-0.5 text-[13px] font-medium text-brand-800">
            {v}
            <X size={12} className="cursor-pointer" onClick={(e) => { e.stopPropagation(); toggle(v); }} />
          </span>
        ))}
        <ChevronDown size={16} className="ml-auto text-muted" />
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-lg border border-line bg-white shadow-xl">
          <input
            autoFocus
            className="w-full border-b border-line px-3 py-2 text-sm outline-none"
            placeholder="Search services…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul role="listbox" aria-multiselectable="true" className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 && <li className="px-3 py-2 text-sm text-muted">No matches</li>}
            {filtered.map((o) => {
              const selected = value.includes(o);
              return (
                <li key={o} role="option" aria-selected={selected}>
                  <button type="button" onClick={() => toggle(o)} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-brand-50">
                    <span className={`grid h-4 w-4 place-items-center rounded border ${selected ? 'border-brand-600 bg-brand-600 text-white' : 'border-brand-300'}`}>
                      {selected && <Check size={11} strokeWidth={3} />}
                    </span>
                    {o}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {error && <p className="mt-1.5 text-[13px] text-danger-600">{error}</p>}
    </div>
  );
}
