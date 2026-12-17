import { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Bell, User, Check, X, LogOut, Menu, Trash2 } from 'lucide-react';
import { Logo } from '@/components/ui';
import { logout, selectUser, isPaperworkComplete } from '@/store/slices/authSlice';
import useClickOutside from '@/hooks/useClickOutside';
import DeleteAccountModal from './DeleteAccountModal';

function IconButton({ children, label, onClick }) {
  return (
    <button onClick={onClick} aria-label={label} className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-white hover:bg-brand-50">
      {children}
    </button>
  );
}

export default function Topbar({ onMenu }) {
  const user = useSelector(selectUser);
  const complete = isPaperworkComplete(user?.paperworkStatus);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(null); // 'notifications' | 'profile' | null
  const [deleteOpen, setDeleteOpen] = useState(false);
  const panelRef = useRef(null);
  useClickOutside(panelRef, () => setOpen(null), !!open);

  return (
    <header className="sticky top-0 z-40 flex h-[68px] items-center gap-4 border-b border-line bg-white px-4 lg:px-6">
      <button className="lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={22} /></button>
      <Logo variant="inline" />

      <button
        onClick={() => navigate('/documents')}
        title={user?.paperworkStatus ? `Paperwork status: ${user.paperworkStatus}` : undefined}
        className={`ml-4 hidden items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold sm:flex ${
          complete ? 'border-success-200 bg-success-50 text-success-600' : 'border-danger-200 bg-danger-50 text-danger-600'
        }`}
      >
        Documents:
        <span className={`grid h-5 w-5 place-items-center rounded-full text-white ${complete ? 'bg-success-600' : 'bg-danger-600'}`}>
          {complete ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}
        </span>
      </button>

      <div ref={panelRef} className="relative ml-auto flex gap-2.5">
        <IconButton label="Notifications" onClick={() => setOpen(open === 'notifications' ? null : 'notifications')}><Bell size={18} /></IconButton>
        <IconButton label="Profile" onClick={() => setOpen(open === 'profile' ? null : 'profile')}><User size={18} /></IconButton>

        {open === 'notifications' && (
          <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-xl border border-line bg-white shadow-xl">
            <div className="border-b border-line px-4 py-3 text-[15px] font-semibold">Notifications</div>
            <p className="px-4 py-8 text-center text-sm text-muted">You're all caught up.</p>
          </div>
        )}

        {open === 'profile' && (
          <div className="absolute right-0 top-12 w-64 overflow-hidden rounded-xl border border-line bg-white shadow-xl">
            <div className="border-b border-line px-4 py-3">
              <div className="text-sm font-semibold">{user?.company.name}</div>
              <div className="truncate text-xs text-muted">{user?.email}</div>
            </div>
            <button
              onClick={() => { dispatch(logout()); navigate('/login'); }}
              className="flex w-full items-center gap-2 px-4 py-3 text-sm hover:bg-brand-50"
            >
              <LogOut size={16} /> Log out
            </button>
            <button
              onClick={() => { setOpen(null); setDeleteOpen(true); }}
              className="flex w-full items-center gap-2 border-t border-line px-4 py-3 text-sm text-danger-600 hover:bg-danger-50"
            >
              <Trash2 size={16} /> Delete account
            </button>
          </div>
        )}
      </div>
      <DeleteAccountModal open={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </header>
  );
}
