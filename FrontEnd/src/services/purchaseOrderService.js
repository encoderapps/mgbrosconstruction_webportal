import { sfGet, sfSend, sfSendOk } from './api';
import { toNumber, text, toLocalDate, htmlToPlainText, decodeHtmlEntities, joinParts, isSigned } from '@/utils/salesforce';

const toPurchaseOrder = (r) => ({
  id: r.id,
  name: r.name ?? '',
  status: r.status ?? '',
  paidAmount: r.paidAmount ?? 0,
  totalAmount: r.totalAmount ?? 0,
  vendor: r.vendor ?? '',
  projectName: r.projectName ?? '',
  createdDate: toLocalDate(r.createdDate),
});

/** GET /purchaseorders?accountId=&view=home|all. `count` is always the account total. */
export async function fetchPurchaseOrders(accountId, view = 'all') {
  const get = (v) => sfGet('/purchaseorders', { accountId, view: v }, 'Unable to load purchase orders.');
  const [data, all] = await Promise.all([get(view), view === 'all' ? null : get('all').catch(() => null)]);
  const items = (data.purchaseOrders ?? []).map(toPurchaseOrder);
  const src = all ?? data;
  const poIdsByName = new Map((all ?? data).purchaseOrders?.map((p) => [p.name, p.id]) ?? []);
  const changeOrders = (src.changeOrders ?? []).map((c) => ({
    id: c.id,
    name: c.name ?? '',
    status: c.status ?? '',
    totalAmount: c.totalAmount ?? 0,
    purchaseOrderName: c.purchaseOrderName ?? '',
    purchaseOrderId: poIdsByName.get(c.purchaseOrderName) ?? null,
    projectName: c.projectName ?? '',
  }));
  return { items, count: src.count ?? src.purchaseOrders?.length ?? items.length, changeOrders };
}

/** paymentTerms arrive as an HTML-escaped JSON string (or an array). */
export function parsePaymentTerms(raw) {
  let records = raw;
  if (typeof raw === 'string') {
    try { records = JSON.parse(decodeHtmlEntities(raw)); } catch { return []; }
  }
  if (!Array.isArray(records)) return [];
  return records.filter((r) => r && typeof r === 'object').map((r, i) => ({
    id: r.id ?? `term-${i}`,
    percentage: toNumber(r.percentage),
    description: typeof r.description === 'string' ? htmlToPlainText(r.description) : '',
    amount: toNumber(r.amount),
  }));
}

export const toLedgerInvoice = (r, i) => ({
  id: r.id || `invoice-${i}`,
  name: r.invoiceNumber ?? r.invoiceNo ?? r.recordNumber ?? r.name ?? '',
  vendorInvoiceNumber: text(r.vendorInvoiceNumber ?? r.vendorNumber),
  status: r.status ?? '',
  amount: toNumber(r.invoiceAmount ?? r.totalAmount ?? r.amount) ?? 0,
  projectName: text(r.project) || text(r.relatedToJobName),
});

/** GET /purchaseorderdetail?poId=&accountId= */
export async function fetchPurchaseOrderDetail(accountId, poId) {
  const data = await sfGet('/purchaseorderdetail', { poId, accountId }, 'Unable to load this purchase order.');
  const po = data.purchaseOrder;
  if (!po) throw new Error(data.message || 'Unable to load this purchase order.');
  const a = po.projectAddress;
  const lineItems = (po.poDetails ?? []).map((r, i) => ({
    id: `item-${i}`,
    category: r.category ?? '',
    productOrService: r.productOrService ?? '',
    description: r.description ? htmlToPlainText(r.description) : '',
    quantity: toNumber(r.quantity) ?? 0,
    unitPrice: toNumber(r.unitPrice) ?? 0,
    amount: toNumber(r.amount) ?? 0,
  }));
  const totalAmount = po.totalAmount || lineItems.reduce((s, i) => s + i.amount, 0);
  const terms = parsePaymentTerms(po.paymentTerms).map((t) => ({
    ...t,
    amount: t.amount ?? (t.percentage != null ? Math.round(totalAmount * t.percentage) / 100 : null),
  }));
  const newestSigned = (po.signedPurchaseOrderFiles ?? [])
    .filter((f) => f.pdfBase64Data)
    .sort((x, y) => (y.signedDate ?? '').localeCompare(x.signedDate ?? ''))[0];
  const vendorSigned = !!po.vendorSigned || isSigned(po.status ?? '');
  return {
    id: po.id,
    name: po.name ?? '',
    status: po.status ?? '',
    project: po.project ?? '',
    projectAddress: joinParts([a?.street, a?.city, [a?.state, a?.postalCode].filter(Boolean).join(' ')]),
    totalAmount,
    lineItems,
    paymentTerms: terms,
    vendorSigned,
    vendorSignedDate: vendorSigned ? po.vendorSignedDate || po.signedDate || null : null,
    contractorSigned: !!po.contractorSigned,
    contractorSignedDate: po.contractorSignedDate || null,
    signedPdfBase64: (newestSigned?.pdfBase64Data || po.pdfBase64Data || '').replace(/^data:[^,]*,/, '').replace(/\s/g, '') || null,
    invoices: po.bookkeepingRecords ? po.bookkeepingRecords.map(toLedgerInvoice) : null,
  };
}

/** POST /purchaseorderchangeorder { accountId, poId } → change orders + invoices of one PO. */
export async function fetchPurchaseOrderChangeOrders(accountId, poId) {
  const data = await sfSend('POST', '/purchaseorderchangeorder', { accountId, poId }, 'Unable to load the change orders for this purchase order.');
  if (!data.success) {
    // Not yet signed by both sides → no change orders or invoices yet.
    if (/\bnot signed\b/i.test(data.message ?? '')) return { changeOrders: [], invoices: [] };
    throw new Error(data.message || 'Unable to load the change orders for this purchase order.');
  }
  return {
    changeOrders: (data.changeOrders ?? []).map((r, i) => ({
      id: r.id || `co-${i}`,
      name: text(r.name) || text(r.changeOrderNo),
      status: r.status ?? '',
      amount: toNumber(r.amount) ?? 0,
      description: text(r.description),
    })),
    invoices: (data.bookkeepingRecords ?? data.invoices ?? []).map(toLedgerInvoice),
  };
}

/** PATCH /modifyPaymentTerms { accountId, poId, paymentTerms: [{ percentage, description }] } */
export async function modifyPaymentTerms(accountId, poId, terms) {
  const data = await sfSendOk(
    'PATCH',
    '/modifyPaymentTerms',
    { accountId, poId, paymentTerms: terms.map((t) => ({ percentage: Number(t.percentage), description: t.description })) },
    'Unable to update the payment terms. Please try again.',
  );
  return parsePaymentTerms(data.paymentTermsList);
}

/** PATCH /signPurchaseOrder { accountId, poId, pdfFileName, pdfBase64Data } */
export async function signPurchaseOrder(accountId, poId, pdfFileName, pdfBase64Data) {
  const data = await sfSendOk('PATCH', '/signPurchaseOrder', { accountId, poId, pdfFileName, pdfBase64Data }, 'Unable to sign the purchase order. Please try again.');
  return { status: data.status || 'Signed', message: data.message || 'Purchase Order signed successfully.' };
}
