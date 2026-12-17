/** Label/value rows (PO detail, contact info, bank account). */
export default function InfoRows({ rows, labelWidth = 'w-40', className = '' }) {
  return (
    <dl className={className}>
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center border-b border-line px-5 py-3 last:border-0">
          <dt className={`${labelWidth} shrink-0 text-sm text-muted`}>{label}</dt>
          <dd className="text-[15px] text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
