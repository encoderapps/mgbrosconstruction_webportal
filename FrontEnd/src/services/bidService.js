import { sfGet, sfSendOk } from './api';
import { toNumber, text, toLocalDate, htmlToPlainText } from '@/utils/salesforce';

const CLOSED = new Set(['send request', 'completed', 'won', 'lost']);
export const isBidEditable = (status = '') => !CLOSED.has(status.trim().toLowerCase());
export const COMPLETED_BID_STATUS = 'Send Request';

const toLineItem = (r) => ({ id: r.id, description: text(r.itemDescription), amount: toNumber(r.offerPrice) ?? 0 });

const toBid = (r) => ({
  id: r.id,
  bidNumber: text(r.bidNumber),
  projectName: text(r.projectName),
  projectAddress: text(r.projectAddress),
  total: toNumber(r.totalAmount),
  status: text(r.status),
  bidDate: toLocalDate(r.createdDate),
  createdDate: r.createdDate ?? '',
  description: htmlToPlainText(r.description ?? '') || text(r.notes),
  lineItems: (r.lineItems ?? []).filter((i) => i?.id && i.isActive !== false).map(toLineItem),
});

/** GET /bids?subcontractorId= (newest first, de-duplicated). */
export async function fetchBids(accountId) {
  const data = await sfGet('/bids', { subcontractorId: accountId }, 'Unable to load bids.');
  const seen = new Set();
  const bids = (data.bids ?? [])
    .filter((r) => r.id && !seen.has(r.id) && seen.add(r.id))
    .map(toBid)
    .sort((a, b) => b.createdDate.localeCompare(a.createdDate));
  return { items: bids, count: bids.length };
}

/** POST /bid-items/ { bidId, itemDescription, offerPrice } */
export async function addBidLineItem(bidId, { description, amount }) {
  if (!description.trim()) throw new Error('Please enter a description for this line item.');
  const offerPrice = Number(amount);
  if (!(offerPrice > 0)) throw new Error('Please enter an amount greater than 0.');
  const data = await sfSendOk('POST', '/bid-items/', { bidId, itemDescription: description.trim(), offerPrice }, 'Unable to save the line item. Please try again.');
  if (!data.bidItem?.id) throw new Error(data.message || 'Unable to save the line item. Please try again.');
  return toLineItem(data.bidItem);
}

/** PATCH /bid-items/ { bidItemId, itemDescription, amount } — same API as the mobile app. */
export async function updateBidLineItem(itemId, { description, amount }) {
  if (!description.trim()) throw new Error('Please enter a description for this line item.');
  const value = Number(amount);
  if (!(value > 0)) throw new Error('Please enter an amount greater than 0.');
  await sfSendOk('PATCH', '/bid-items/', { bidItemId: itemId, itemDescription: description.trim(), amount: value }, 'Unable to update the line item. Please try again.');
}

/** DELETE /bid-items/ { bidItemId } — same API as the mobile app. */
export async function deleteBidLineItem(itemId) {
  await sfSendOk('DELETE', '/bid-items/', { bidItemId: itemId }, 'Unable to delete the line item. Please try again.');
}

/** PATCH /bids/update/ { bidId } — marks the bid complete (e.g. New → "Send Request"). */
export async function completeBid(bidId) {
  const data = await sfSendOk('PATCH', '/bids/update/', { bidId }, 'Unable to complete the bid. Please try again.');
  return data.updatedStatus?.trim() || COMPLETED_BID_STATUS;
}
