import { useId } from 'react';

export default function Textarea({ label, className = '', id, ...props }) {
  const autoId = useId();
  const tid = id || props.name || autoId;
  return (
    <div className={className}>
      {label && <label htmlFor={tid} className="label">{label}</label>}
      <textarea id={tid} rows={4} className="field resize-y" {...props} />
    </div>
  );
}
