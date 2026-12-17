/** Colour for any Salesforce status text (POs, invoices, bids, projects, documents). */
const RULES = [
  ['danger', /\b(not signed|expired|rejected|declined|lost|missing|cancel+ed|void)\b/i],
  ['warning', /\b(pending|awaiting|ready for signature|expiring|partially|waiting|requested|invited|punch list|mobilizing|draft review)\b/i],
  ['success', /\b(signed|paid|won|awarded|completed?|valid|verified|active|confirmed|received|approved)\b/i],
  ['info', /\b(submitted|send request|in progress|ordered|open|delivery|pickup|new|sent)\b/i],
];
const TONES = {
  neutral: 'bg-neutral-50 text-neutral-600',
  info: 'bg-info-50 text-info-600',
  success: 'bg-success-50 text-success-600',
  warning: 'bg-warning-50 text-warning-600',
  danger: 'bg-danger-50 text-danger-600',
};

export const statusTone = (status = '') => RULES.find(([, re]) => re.test(status))?.[0] ?? 'neutral';

export default function StatusBadge({ status, className = '' }) {
  if (!status) return <span className="text-muted">—</span>;
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[statusTone(status)]} ${className}`}>
      {status}
    </span>
  );
}
