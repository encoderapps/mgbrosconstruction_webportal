import { useEffect, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { useCreateInvoiceMutation, useGetPurchaseOrdersQuery } from '@/store/portalApi';
import { isSigned, todayDate } from '@/utils/salesforce';

/** POST /bookkeeping/invoice/create/ — a Draft invoice on one of the account's signed POs. */
export default function CreateInvoiceModal({ open, onClose, defaultPoId }) {
  const pos = useGetPurchaseOrdersQuery('all', { skip: !open });
  const signedPos = (pos.data?.items ?? []).filter((p) => isSigned(p.status) || p.id === defaultPoId);
  const initial = { poId: defaultPoId ?? '', vendorInvoiceNumber: '', amount: '', dueDate: '', notes: '' };
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const [createInvoice, { isLoading }] = useCreateInvoiceMutation();

  useEffect(() => {
    if (open) { setValues({ ...initial, poId: defaultPoId ?? '' }); setError(''); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultPoId]);

  const onChange = (e) => { setValues({ ...values, [e.target.name]: e.target.value }); setError(''); };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!values.poId) return setError('Please choose a purchase order.');
    const result = await createInvoice(values);
    if (result.error) setError(result.error.message);
    else onClose(true);
  };

  return (
    <Modal open={open} onClose={() => onClose(false)} title="Add Invoice"
      footer={<>
        <Button variant="outline" size="sm" className="h-9" onClick={() => onClose(false)}>Cancel</Button>
        <Button size="sm" className="h-9" type="submit" form="create-invoice-form" disabled={isLoading}>{isLoading ? 'Submitting…' : 'Submit Invoice'}</Button>
      </>}>
      <form id="create-invoice-form" onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        {error && (
          <div className="flex gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2.5 text-[13px] text-danger-600 sm:col-span-2">
            <CircleAlert size={16} className="mt-px shrink-0" /> {error}
          </div>
        )}
        <Select label="Purchase Order" name="poId" className="sm:col-span-2"
          placeholder={pos.isLoading ? 'Loading…' : signedPos.length ? 'Select a signed purchase order' : 'No signed purchase orders'}
          options={signedPos.map((p) => ({ value: p.id, label: `${p.name}${p.projectName ? ` — ${p.projectName}` : ''}` }))}
          value={values.poId} onChange={onChange} disabled={Boolean(defaultPoId)} />
        <Input label="Vendor Invoice Number" name="vendorInvoiceNumber" placeholder="e.g. INV-2041" value={values.vendorInvoiceNumber} onChange={onChange} />
        <Input label="Amount ($)" name="amount" inputMode="decimal" placeholder="0.00" value={values.amount} onChange={onChange} />
        <Input label="Due Date" name="dueDate" type="date" min={todayDate()} value={values.dueDate} onChange={onChange} />
        <Textarea label="Notes" name="notes" placeholder="Optional" value={values.notes} onChange={onChange} className="sm:col-span-2" />
      </form>
    </Modal>
  );
}
