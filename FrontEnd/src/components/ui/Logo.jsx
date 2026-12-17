import logoMark from '@/assets/logo-mark.png';

/**
 * MG Bros house logo (src/assets/logo-mark.png). The company name is rendered as
 * text so it stays sharp. `light` turns the logo white for dark backgrounds.
 */
export function LogoMark({ className = '', light = false }) {
  return (
    <img
      src={logoMark}
      alt="MG Bros Construction"
      className={`object-contain ${className}`}
      style={light ? { filter: 'brightness(0) invert(1)' } : undefined}
      draggable="false"
    />
  );
}

export default function Logo({ variant = 'stacked', light = false }) {
  if (variant === 'inline') {
    return (
      <div className="flex items-center gap-3">
        <LogoMark className="h-7 w-auto" />
        <div className="leading-tight">
          <div className="text-[11px] font-bold uppercase tracking-wide text-brand-700">MG Bros Construction, Inc.</div>
          <div className="text-[11px] text-muted">Subcontractor Portal</div>
        </div>
      </div>
    );
  }
  if (variant === 'left') {
    return (
      <div>
        <LogoMark light={light} className="mb-3 h-[70px] w-auto" />
        <div className="text-xl font-bold uppercase tracking-wide text-white">MG Bros Construction, Inc.</div>
        <div className="text-[15px] text-white/85">Subcontractor Portal</div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center text-center">
      <LogoMark className="mb-2 h-16 w-auto" />
      <div className="text-[22px] font-bold uppercase tracking-wide text-brand-600">MG Bros Construction, Inc.</div>
      <div className="text-[17px] font-semibold text-brand-500">Subcontractor Portal</div>
    </div>
  );
}
