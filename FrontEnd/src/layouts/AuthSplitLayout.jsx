import { Check, Lock } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { Logo } from '@/components/ui';

const FEATURES = ['Manage bids and projects', 'Submit and track documents', 'View invoices and payments', 'Stay updated on opportunities'];

/** Login / Forgot Password layout: brown brand panel (left) + form column (right). */
export default function AuthSplitLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[51%_49%]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-b from-brand-600 to-[#6f5a51] px-16 py-14 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -bottom-40 right-[-12%] h-[520px] w-[520px] rounded-full bg-white/5" />
        <Logo variant="left" light />
        <div className="my-auto max-w-md">
          <h1 className="text-[40px] font-bold leading-[1.12]">Everything you need to work with MG Bros, in one place.</h1>
          <p className="mt-6 text-[17px] leading-relaxed text-white/80">
            Track purchase orders, submit invoices, keep your compliance documents current and stay on top of new bid opportunities.
          </p>
          <ul className="mt-8 space-y-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-3 text-[15px]">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white/25"><Check size={12} strokeWidth={3} /></span>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-[13px] text-white/75">
          <Lock size={13} /> Your information is securely transmitted to Plaid for verification. We do not store your information.
        </p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
