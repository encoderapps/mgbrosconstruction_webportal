import { sfGet, sfSendOk } from './api';
import { toNumber, text, todayDate } from '@/utils/salesforce';

const toInvoice = (r, i) => ({
  id: r.id || r.invoiceId || `invoice-${i}`,
  invoiceNumber: text(r.invoiceNumber),
  vendorInvoiceNumber: text(r.vendorNumber) || text(r.vendorInvoiceNumber),
  amount: toNumber(r.invoiceAmount ?? r.totalAmount),
  status: text(r.status),
  projectName: text(r.project) || text(r.relatedToJobName),
  purchaseOrderId: r.jobPurchaseOrderId ?? null,
});

/** GET /bookkeeping/fetch?accountId=&view=recent|all */
export async function fetchInvoices(accountId, view = 'all') {
  const data = await sfGet('/bookkeeping/fetch', { accountId, view }, 'Unable to load invoices.');
  const items = (data.invoices ?? []).map(toInvoice);
  return { items, count: data.totalRecords ?? items.length };
}

export function parseInvoiceAmount(value) {
  const cleaned = String(value).replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return n > 0 ? n : null;
}

/** POST /bookkeeping/invoice/create/ { jobPurchaseOrderId, accountId, invoiceAmount, vendorNumber, dueDate, notes? } */
export async function createInvoice(accountId, { poId, amount, vendorInvoiceNumber, dueDate, notes }) {
  const invoiceAmount = parseInvoiceAmount(amount);
  if (invoiceAmount === null) throw new Error('Please enter an amount greater than 0, e.g. 150 or 150.75.');
  if (!vendorInvoiceNumber?.trim()) throw new Error('Please enter the vendor invoice number.');
  if (!dueDate) throw new Error('Please select a due date.');
  if (dueDate < todayDate()) throw new Error('The due date cannot be in the past.');
  const data = await sfSendOk(
    'POST',
    '/bookkeeping/invoice/create/',
    {
      jobPurchaseOrderId: poId,
      accountId,
      invoiceAmount,
      vendorNumber: vendorInvoiceNumber.trim(),
      dueDate,
      ...(notes?.trim() && { notes: notes.trim() }),
    },
    'Unable to create the invoice. Please try again.',
  );
  return data.invoice ?? null;
}
