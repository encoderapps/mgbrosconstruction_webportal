import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, CheckCircle2, CircleAlert, MapPin, Pencil, Trash2 } from 'lucide-react';
import { Button, DataTable, Input, Modal, PageHeader, QueryState, StatusBadge } from '@/components/ui';
import { useGetBidsQuery, useAddBidLineItemMutation, useUpdateBidLineItemMutation, useDeleteBidLineItemMutation, useCompleteBidMutation } from '@/store/portalApi';
import { isBidEditable } from '@/services/bidService';
import { currencyCents, formatDate } from '@/utils/format';

/**
 * Bid details (from GET /bids); add / edit / delete line items (POST / PATCH / DELETE /bid-items/);
 * mark complete (PATCH /bids/update/).
 */
export default function BidDetail() {
  const { id } = useParams();
  const query = useGetBidsQuery();
  const bid = query.data?.items.find((b) => b.id === id);
  const editable = bid && isBidEditable(bid.status);
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null → the modal adds, an id → it edits that item
  const [deleteItem, setDeleteItem] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [item, setItem] = useState({ description: '', amount: '' });
  const [error, setError] = useState('');
  const [addLineItem, addState] = useAddBidLineItemMutation();
  const [updateLineItem, updateState] = useUpdateBidLineItemMutation();
  const [deleteLineItem, deleteState] = useDeleteBidLineItemMutation();
  const saving = addState.isLoading || updateState.isLoading;

  const openAdd = () => { setError(''); setEditingId(null); setItem({ description: '', amount: '' }); setAddOpen(true); };
  const openEdit = (row) => { setError(''); setEditingId(row.id); setItem({ description: row.description, amount: String(row.amount) }); setAddOpen(true); };
  const [completeBid, completeState] = useCompleteBidMutation();

  const onAdd = async (e) => {
    e.preventDefault();
    const result = editingId
      ? await updateLineItem({ itemId: editingId, item })
      : await addLineItem({ bidId: id, item });
    if (result.error) return setError(result.error.message);
    setItem({ description: '', amount: '' });
    setAddOpen(false);
  };

  const onDelete = async () => {
    const result = await deleteLineItem(deleteItem.id);
    if (result.error) setError(result.error.message);
    setDeleteItem(null);
  };

  const onComplete = async () => {
    const result = await completeBid(id);
    if (result.error) setError(result.error.message);
    setConfirmOpen(false);
  };

  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title={bid?.bidNumber || 'Bid'} breadcrumb="Bids / Details" subtitle={bid?.projectName} backTo="/bids"
        actions={editable && (
          <>
            <Button variant="outline" size="sm" className="h-9" icon={Plus} onClick={openAdd}>Add Line Item</Button>
            <Button size="sm" className="h-9" icon={CheckCircle2} onClick={() => { setError(''); setConfirmOpen(true); }} disabled={!bid.lineItems.length}>Mark as Complete</Button>
          </>
        )} />
      <QueryState query={query} empty={query.isSuccess && !bid} emptyText="This bid could not be found.">
        {bid && (
          <div className="space-y-5">
            {error && (
              <div className="flex gap-2 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-600"><CircleAlert size={17} /> {error}</div>
            )}
            <div className="grid gap-4 sm:grid-cols-3">
              {[['Status', <StatusBadge key="s" status={bid.status} />], ['Bid Total', currencyCents(bid.total)], ['Bid Date', formatDate(bid.bidDate)]].map(([l, v]) => (
                <div key={l} className="card px-5 py-4"><div className="text-[13px] text-muted">{l}</div><div className="mt-1 text-lg font-semibold">{v}</div></div>
              ))}
            </div>
            {(bid.projectAddress || bid.description) && (
              <div className="card space-y-2 px-5 py-4 text-sm">
                {bid.projectAddress && <p className="flex items-center gap-1.5"><MapPin size={15} className="text-muted" /> {bid.projectAddress}</p>}
                {bid.description && <p className="whitespace-pre-line text-ink/85">{bid.description}</p>}
              </div>
            )}
            <section className="card overflow-hidden">
              <h2 className="border-b border-line px-5 py-4 text-[17px] font-semibold">Line Items <span className="text-sm font-normal text-muted">({bid.lineItems.length})</span></h2>
              <DataTable rowKey="id" emptyText={editable ? 'Add at least one line item, then mark the bid as complete.' : 'No line items.'} columns={[
                { key: 'description', header: 'Description', className: 'whitespace-normal!' },
                { key: 'amount', header: 'Offer Price', align: 'right', render: (r) => currencyCents(r.amount) },
                ...(editable ? [{
                  key: 'actions', header: '', align: 'right', render: (r) => (
                    <div className="flex justify-end gap-1">
                      <button type="button" title="Edit line item" aria-label="Edit line item" onClick={() => openEdit(r)}
                        className="rounded-md p-1.5 text-brand-700 hover:bg-brand-50"><Pencil size={16} /></button>
                      <button type="button" title="Delete line item" aria-label="Delete line item" onClick={() => { setError(''); setDeleteItem(r); }}
                        className="rounded-md p-1.5 text-danger-600 hover:bg-danger-50"><Trash2 size={16} /></button>
                    </div>
                  ),
                }] : []),
              ]} rows={bid.lineItems} />
            </section>
            {!editable && <p className="text-sm text-muted">This bid is {bid.status.toLowerCase()} and can no longer be changed.</p>}
          </div>
        )}
      </QueryState>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title={editingId ? 'Edit Line Item' : 'Add Line Item'} size="sm"
        footer={<>
          <Button variant="outline" size="sm" className="h-9" onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button size="sm" className="h-9" type="submit" form="add-bid-item" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
        </>}>
        <form id="add-bid-item" onSubmit={onAdd} noValidate className="space-y-4">
          {error && <p className="text-[13px] text-danger-600">{error}</p>}
          <Input label="Description" value={item.description} placeholder="e.g. HVAC rough-in, 1st floor" onChange={(e) => setItem({ ...item, description: e.target.value })} />
          <Input label="Offer Price ($)" inputMode="decimal" value={item.amount} placeholder="0.00" onChange={(e) => setItem({ ...item, amount: e.target.value })} />
        </form>
      </Modal>

      <Modal open={!!deleteItem} onClose={() => setDeleteItem(null)} title="Delete Line Item" size="sm"
        footer={<>
          <Button variant="outline" size="sm" className="h-9" onClick={() => setDeleteItem(null)}>Cancel</Button>
          <Button variant="danger" size="sm" className="h-9" onClick={onDelete} disabled={deleteState.isLoading}>{deleteState.isLoading ? 'Deleting…' : 'Delete'}</Button>
        </>}>
        <p className="text-sm">Delete <span className="font-semibold">{deleteItem?.description}</span> ({currencyCents(deleteItem?.amount)}) from this bid?</p>
      </Modal>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Mark Bid as Complete" size="sm"
        footer={<>
          <Button variant="outline" size="sm" className="h-9" onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button size="sm" className="h-9" onClick={onComplete} disabled={completeState.isLoading}>{completeState.isLoading ? 'Submitting…' : 'Mark Complete'}</Button>
        </>}>
        <p className="text-sm">This sends the bid to MG Bros for review. You won't be able to change it afterwards.</p>
      </Modal>
    </div>
  );
}
