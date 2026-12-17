import IconCircle from './IconCircle';

/** Icon + title + subtitle header used on auth and registration cards. */
export default function CardHeader({ icon, title, subtitle, tone, className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <IconCircle icon={icon} tone={tone} />
      <div>
        <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
        {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
      </div>
    </div>
  );
}
