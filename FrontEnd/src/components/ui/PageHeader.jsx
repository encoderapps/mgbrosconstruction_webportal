import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PageHeader({ title, count, subtitle, breadcrumb, actions, backTo }) {
  const navigate = useNavigate();
  return (
    <div className="mb-6 flex flex-wrap items-start gap-4">
      <button
        onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
        className="mt-1 grid h-9 w-9 place-items-center rounded-lg border border-line bg-white hover:bg-brand-50"
        aria-label="Go back"
      >
        <ChevronLeft size={18} />
      </button>
      <div className="flex-1">
        {breadcrumb && <p className="mb-0.5 text-[13px] text-muted">{breadcrumb}</p>}
        <h1 className="text-[26px] font-bold leading-tight">
          {title} {count !== undefined && <span className="text-lg font-medium text-muted">({count})</span>}
        </h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-3">{actions}</div>}
    </div>
  );
}
