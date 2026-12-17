import { Fragment } from 'react';
import { Check } from 'lucide-react';

export default function Stepper({ steps, current }) {
  return (
    <div className="mx-auto mb-7 flex max-w-[780px] items-start">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <Fragment key={label}>
            <div className="flex w-20 shrink-0 flex-col items-center">
              <span
                className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold ${
                  active ? 'bg-brand-700 text-white ring-4 ring-brand-100' : done ? 'bg-brand-400 text-white' : 'bg-brand-100 text-brand-400'
                }`}
              >
                {done ? <Check size={15} strokeWidth={2.5} /> : n}
              </span>
              <span className={`mt-2 whitespace-nowrap text-xs ${active ? 'font-semibold text-ink' : done ? 'text-muted' : 'text-brand-400'}`}>
                {label}
              </span>
            </div>
            {n < steps.length && <span className={`mt-[18px] h-0.5 flex-1 ${done ? 'bg-brand-400' : 'bg-line'}`} />}
          </Fragment>
        );
      })}
    </div>
  );
}
