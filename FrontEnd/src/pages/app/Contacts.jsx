import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Avatar, Button, PageHeader, QueryState } from '@/components/ui';
import { useGetContactsQuery } from '@/store/portalApi';
import { selectCompany } from '@/store/slices/authSlice';
import { fullName } from '@/utils/format';

export default function Contacts() {
  const query = useGetContactsQuery();
  const contacts = query.data ?? [];
  const company = useSelector(selectCompany);
  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title="Contacts" count={query.data ? contacts.length : undefined} subtitle={company?.name} backTo="/dashboard"
        actions={<Button size="sm" icon={Plus} to="/contacts/new" className="h-9">Add Contact</Button>} />
      <QueryState query={query} empty={contacts.length === 0} emptyText="No contacts yet. Add your first contact.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {contacts.map((c) => (
            <Link key={c.id} to={`/contacts/${c.id}`} className="card flex items-center gap-3.5 px-5 py-5 transition hover:border-brand-300">
              <Avatar name={fullName(c)} size={48} />
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold">{[c.salutation, fullName(c)].filter(Boolean).join(' ')}</div>
                {c.phone && <div className="text-[13px] text-muted">{c.phone}</div>}
                <div className="truncate text-[13px] text-link">{c.email}</div>
              </div>
            </Link>
          ))}
        </div>
      </QueryState>
    </div>
  );
}
