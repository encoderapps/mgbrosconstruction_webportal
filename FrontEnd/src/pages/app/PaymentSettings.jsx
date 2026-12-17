import { useState } from 'react';
import { Landmark, Download, CircleAlert, CheckCircle2, Pencil } from 'lucide-react';
import { Button, IconCircle, InfoRows, Input, PageHeader, QueryState, StatusBadge } from '@/components/ui';
import { useGetAchQuery, useSaveAchMutation } from '@/store/portalApi';
import { downloadAchPdf, maskAccount, ROUTING_NUMBER_LENGTH } from '@/services/paymentService';
import { downloadBlob } from '@/utils/salesforce';
import { formatDate } from '@/utils/format';

const EMPTY = { bankName: '', accountNumber: '', confirmAccountNumber: '', routingNumber: '' };
const digits = (s) => s.replace(/\D/g, '');

/** ACH bank details: GET /ach/subcontractor/v1/ and POST /ach/v1/ (creates the ACH form). */
export default function PaymentSettings() {
  const query = useGetAchQuery();
  const ach = query.data;
  const [saveAch, saveState] = useSaveAchMutation();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [downloading, setDownloading] = useState(false);

  const set = (k, onlyDigits) => (e) => { setForm({ ...form, [k]: onlyDigits ? digits(e.target.value) : e.target.value }); setError(''); };

  const onSave = async (e) => {
    e.preventDefault();
    const result = await saveAch(form);
    if (result.error) return setError(result.error.message);
    setEditing(false);
    setForm(EMPTY);
    setNotice(result.data?.message || 'Bank details saved. Your ACH form has been generated.');
  };

  const onDownload = async () => {
    setDownloading(true);
    try { downloadBlob(await downloadAchPdf(ach.pdf), ach.pdf.fileName); } catch (e) { setError(e.message); } finally { setDownloading(false); }
  };

  const showForm = editing || (query.isSuccess && !ach);

  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title="Payment Settings" subtitle="Where MG Bros sends your payments" backTo="/dashboard" />
      {notice && <div className="mb-5 flex items-center gap-2 rounded-xl border border-success-200 bg-success-50 px-5 py-3 text-sm font-medium text-success-600"><CheckCircle2 size={18} /> {notice}</div>}
      <QueryState query={query}>
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <section className="card overflow-hidden">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <IconCircle icon={Landmark} size={34} />
              <h2 className="text-[17px] font-semibold">Bank Account (ACH)</h2>
              {ach && <StatusBadge status="Verified" />}
            </div>
            {ach ? (
              <>
                <InfoRows labelWidth="w-40" className="border-b border-line" rows={[
                  ['Bank', ach.bankName || '—'],
                  ['Account Holder', ach.accountHolderName || '—'],
                  ['Account Type', ach.accountType],
                  ['Account', maskAccount(ach.accountNumber)],
                  ['Routing', maskAccount(ach.routingNumber)],
                  ['ACH Form', ach.generatedAt ? `Generated ${formatDate(ach.generatedAt.slice(0, 10))}` : '—'],
                ]} />
                <div className="flex flex-wrap gap-3 p-5">
                  {!editing && <Button size="sm" icon={Pencil} className="h-9" onClick={() => { setNotice(''); setEditing(true); }}>Change Bank Account</Button>}
                  {ach.pdf && <Button variant="outline" size="sm" icon={Download} className="h-9" onClick={onDownload} disabled={downloading}>{downloading ? 'Downloading…' : 'Download ACH Form'}</Button>}
                </div>
              </>
            ) : (
              <p className="px-5 py-6 text-sm text-muted">No bank account on file yet. Add one to receive payments by ACH direct deposit.</p>
            )}
          </section>

          {showForm && (
            <section className="card overflow-hidden">
              <div className="flex items-center gap-3 border-b border-line px-5 py-4">
                <IconCircle icon={Landmark} size={34} />
                <h2 className="text-[17px] font-semibold">{ach ? 'Change Bank Account' : 'Add Bank Account'}</h2>
              </div>
              <form onSubmit={onSave} noValidate className="space-y-4 p-6">
                {error && <div className="flex gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2.5 text-[13px] text-danger-600"><CircleAlert size={16} className="mt-px shrink-0" /> {error}</div>}
                <Input id="ach-bank" label="Bank Name" value={form.bankName} onChange={set('bankName')} placeholder="e.g. Chase Bank" />
                <Input id="ach-acct" label="Account Number" inputMode="numeric" value={form.accountNumber} onChange={set('accountNumber', true)} autoComplete="off" />
                <Input id="ach-acct2" label="Confirm Account Number" inputMode="numeric" value={form.confirmAccountNumber} onChange={set('confirmAccountNumber', true)} autoComplete="off" />
                <Input id="ach-routing" label="Routing Number" inputMode="numeric" maxLength={ROUTING_NUMBER_LENGTH} value={form.routingNumber} onChange={set('routingNumber', true)} placeholder={`${ROUTING_NUMBER_LENGTH} digits`} />
                <div className="flex gap-3">
                  {ach && <Button variant="outline" size="sm" className="h-9" onClick={() => { setEditing(false); setError(''); }}>Cancel</Button>}
                  <Button type="submit" size="sm" className="h-9" disabled={saveState.isLoading}>{saveState.isLoading ? 'Saving…' : 'Save & Generate ACH Form'}</Button>
                </div>
              </form>
            </section>
          )}
        </div>
      </QueryState>
    </div>
  );
}
