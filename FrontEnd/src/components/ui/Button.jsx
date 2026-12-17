import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  outline: 'border border-brand-600 bg-white text-brand-700 hover:bg-brand-50',
  soft: 'bg-brand-200 text-brand-800 hover:bg-brand-300',
  success: 'border border-success-600 bg-white text-success-600 hover:bg-success-50',
  danger: 'bg-danger-600 text-white hover:bg-red-700',
  ghost: 'text-brand-700 hover:bg-brand-50',
};
const SIZES = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-11 px-5 text-[15px]',
};

export default function Button({ variant = 'primary', size = 'md', to, icon: Icon, full, className = '', children, ...props }) {
  const cls = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${full ? 'w-full' : ''} ${className}`;
  const content = (
    <>
      {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2} />}
      {children}
    </>
  );
  if (to) return <Link to={to} className={cls} {...props}>{content}</Link>;
  return <button type="button" className={cls} {...props}>{content}</button>;
}
