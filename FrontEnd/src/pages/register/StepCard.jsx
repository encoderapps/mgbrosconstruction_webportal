import { CardHeader, SecureNote } from '@/components/ui';

/** Card wrapper for each registration step + the secure note under it. */
export default function StepCard({ icon, title, subtitle, children }) {
  return (
    <>
      <div className="card p-6">
        {icon && <CardHeader icon={icon} title={title} subtitle={subtitle} className="mb-6" />}
        {children}
      </div>
      <SecureNote className="mt-5" />
    </>
  );
}

export function StepActions({ onBack, nextLabel = 'Continue', nextDisabled, loading }) {
  return (
    <div className="mt-6 flex gap-3">
      {onBack && (
        <button type="button" onClick={onBack} className="h-11 w-36 rounded-lg border border-brand-600 font-semibold text-brand-700 hover:bg-brand-50">
          Back
        </button>
      )}
      <button
        type="submit"
        disabled={nextDisabled || loading}
        className="h-11 flex-1 rounded-lg bg-brand-600 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {nextLabel}
      </button>
    </div>
  );
}
