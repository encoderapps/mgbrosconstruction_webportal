import { useId } from 'react';

export default function Select({ label, options = [], placeholder, error, className = '', id, ...props }) {
  const autoId = useId();
  const selectId = id || props.name || autoId;
  return (
    <div className={className}>
      {label && <label htmlFor={selectId} className="label">{label}</label>}
      <select id={selectId} className={`field appearance-auto ${error ? 'field-error' : ''}`} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const value = typeof o === 'string' ? o : o.value;
          const text = typeof o === 'string' ? o : o.label;
          return <option key={value} value={value}>{text}</option>;
        })}
      </select>
      {error && <p className="mt-1.5 text-[13px] text-danger-600">{error}</p>}
    </div>
  );
}
