import { Navigate, useParams } from 'react-router-dom';
import { SquarePen } from 'lucide-react';
import { Avatar, Button, InfoRows, PageHeader, QueryState } from '@/components/ui';
import { useGetContactsQuery } from '@/store/portalApi';
import { fullName } from '@/utils/format';

export default function ContactDetails() {
  const { id } = useParams();
  const query = useGetContactsQuery();
  const c = query.data?.find((x) => x.id === id);
  if (query.isSuccess && !c) return <Navigate to="/contacts" replace />;
  const name = c ? fullName(c) : '';

  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title="Contact Details" breadcrumb="Contacts / Contact Details" backTo="/contacts" />
      <QueryState query={query}>
        {c && (
          <div className="grid items-start gap-5 lg:grid-cols-[300px_1fr]">
            <div className="card flex flex-col items-center px-7 py-8 text-center">
              <Avatar name={name} size={96} />
              <h2 className="mt-4 text-xl font-semibold">{name}</h2>
              <p className="text-[15px] text-muted">{c.email}</p>
              <Button full icon={SquarePen} to={`/contacts/${c.id}/edit`} className="mt-5">Edit Contact</Button>
            </div>
            <div className="card overflow-hidden">
              <h3 className="border-b border-line px-5 py-4 text-[17px] font-semibold">Contact Information</h3>
              <InfoRows rows={[
                ['Salutation', c.salutation || '—'],
                ['Full Name', name],
                ['Email', c.email ? <a key="e" href={`mailto:${c.email}`} className="link">{c.email}</a> : '—'],
                ['Phone', c.phone || '—'],
                ['Address', c.address || '—'],
              ]} />
            </div>
          </div>
        )}
      </QueryState>
    </div>
  );
}
