import { Search } from 'lucide-react';

export default function SearchInput({ className = '', ...props }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a918b]" />
      <input type="search" className="field h-[38px] py-0 pl-10 text-sm" {...props} />
    </div>
  );
}
