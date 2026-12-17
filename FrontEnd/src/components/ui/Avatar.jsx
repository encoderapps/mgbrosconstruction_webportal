export const initials = (name = '') =>
  name.replace(/^(Mr|Ms|Mrs|Dr)\.?\s+/i, '').split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();

export default function Avatar({ name, size = 40, variant = 'solid', className = '' }) {
  const styles = variant === 'solid' ? 'bg-brand-600 text-white' : 'bg-brand-200 text-brand-700';
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${styles} ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
}
