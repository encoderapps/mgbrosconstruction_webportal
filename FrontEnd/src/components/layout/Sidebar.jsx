import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Lock } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { selectCompany } from '@/store/slices/authSlice';
import useCompliance from '@/hooks/useCompliance';
import { useGetPurchaseOrdersQuery, useGetBidsQuery, useGetProjectsQuery, useGetInvoicesQuery } from '@/store/portalApi';

export default function Sidebar({ open, onClose }) {
  const { locked } = useCompliance();
  const company = useSelector(selectCompany);
  const skip = { skip: locked };
  const counts = {
    purchaseOrders: useGetPurchaseOrdersQuery('all', skip).data?.count,
    bids: useGetBidsQuery(undefined, skip).data?.count,
    projects: useGetProjectsQuery(undefined, skip).data?.count,
    invoices: useGetInvoicesQuery('all', skip).data?.count,
  };

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed bottom-0 left-0 top-[68px] z-30 flex w-64 flex-col border-r border-line bg-white px-3.5 py-5 transition-transform lg:sticky lg:h-[calc(100vh-68px)] lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 rounded-xl border border-line px-4 py-3">
          <div className="truncate text-[15px] font-semibold">{company?.name || 'Subcontractor'}</div>
          <div className="text-[13px] text-muted">{company?.role}</div>
        </div>

        <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">Menu</div>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, lockable, countKey }) => {
            if (lockable && locked) {
              return (
                <span key={to} className="flex h-10 items-center gap-3 rounded-lg px-3 text-[15px] text-[#b3aaa4]" title="Locked until your documents are current">
                  <Icon size={18} strokeWidth={1.8} />
                  <span className="flex-1">{label}</span>
                  <Lock size={14} />
                </span>
              );
            }
            const count = countKey ? counts[countKey] : undefined;
            return (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex h-10 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors ${isActive ? 'bg-brand-600 font-medium text-white' : 'text-ink hover:bg-brand-50'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={18} strokeWidth={1.8} />
                    <span className="flex-1">{label}</span>
                    {count != null && (
                      <span className={`rounded-full px-2 text-[11px] font-semibold ${isActive ? 'bg-white/20 text-white' : 'bg-brand-100 text-muted'}`}>{count}</span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <p className="mt-auto px-3 text-xs text-[#9a918b]">© {new Date().getFullYear()} MG Bros Construction, Inc.</p>
      </aside>
    </>
  );
}
