import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/** Text input with optional label, leading icon, password toggle and error message. */
export default function Input({ label, icon: Icon, error, type = 'text', className = '', id, ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const autoId = useId();
  const inputId = id || props.name || autoId;
  return (
    <div className={className}>
      {label && <label htmlFor={inputId} className="label">{label}</label>}
      <div className="relative">
        {Icon && <Icon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a918b]" />}
        <input
          id={inputId}
          type={isPassword && show ? 'text' : type}
          className={`field ${Icon ? 'pl-10' : ''} ${isPassword ? 'pr-11' : ''} ${error ? 'field-error' : ''}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9a918b] hover:text-ink"
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-[13px] text-danger-600">{error}</p>}
    </div>
  );
}
