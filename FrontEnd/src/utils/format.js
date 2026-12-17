export const currency = (n) =>
  n == null ? '—' : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export const fullName = (c) => [c.firstName, c.middleName, c.lastName, c.suffix].filter(Boolean).join(' ');

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export const PASSWORD_RULES = [
  { label: 'At least 12 characters long', test: (p) => p.length >= 12 },
  { label: 'Includes uppercase and lowercase letters', test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: 'Includes at least one number', test: (p) => /\d/.test(p) },
  { label: 'Includes at least one special character (e.g., !, @, #)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export const currencyCents = (n) =>
  n == null ? '—' : n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

/** Unique, non-empty statuses for a filter dropdown. */
export const uniqueStatuses = (rows, key = 'status') => [...new Set(rows.map((r) => r[key]).filter(Boolean))].sort();

/** YYYY-MM-DD → "Mar 23, 2026" */
export const formatDate = (d) => {
  if (!d) return '—';
  const [y, m, day] = d.slice(0, 10).split('-').map(Number);
  const date = new Date(y, m - 1, day);
  return Number.isNaN(date.getTime()) ? d : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
