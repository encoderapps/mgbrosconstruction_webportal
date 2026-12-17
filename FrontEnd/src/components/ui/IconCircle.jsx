const TONES = {
  brand: 'bg-brand-100 text-brand-700',
  success: 'bg-success-50 text-success-600',
  danger: 'bg-danger-50 text-danger-600',
};
export default function IconCircle({ icon: Icon, size = 40, tone = 'brand', className = '' }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full ${TONES[tone]} ${className}`} style={{ width: size, height: size }}>
      <Icon size={Math.round(size * 0.42)} strokeWidth={1.8} />
    </span>
  );
}
