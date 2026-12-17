import { Home, User, ShoppingBag, ClipboardCheck, BriefcaseBusiness, FileText, Folder, CreditCard } from 'lucide-react';

/** lockable: hidden behind the expired-documents lock. countKey: badge from Redux state. */
export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/contacts', label: 'Contacts', icon: User },
  { to: '/purchase-orders', label: 'Purchase Orders', icon: ShoppingBag, lockable: true, countKey: 'purchaseOrders' },
  { to: '/bids', label: 'Bids', icon: ClipboardCheck, lockable: true, countKey: 'bids' },
  { to: '/projects', label: 'Projects', icon: BriefcaseBusiness, lockable: true, countKey: 'projects' },
  { to: '/invoices', label: 'Invoices', icon: FileText, lockable: true, countKey: 'invoices' },
  { to: '/documents', label: 'Documents', icon: Folder },
  { to: '/payment-settings', label: 'Payment Settings', icon: CreditCard, lockable: true },
];
