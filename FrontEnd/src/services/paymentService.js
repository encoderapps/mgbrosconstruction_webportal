import { sfGet, sfSendOk, sfDownload } from './api';
import { text } from '@/utils/salesforce';

const SF_API_VERSION = 'v60.0';
export const ROUTING_NUMBER_LENGTH = 9;

function latestAchPdf(records = []) {
  let latest = null;
  let latestTime = -Infinity;
  for (const r of records) {
    const downloadUrl = text(r?.pdfDownloadUrl);
    if (!r || !downloadUrl || r.pdfAvailable === false) continue;
    const createdDate = text(r.pdfCreatedDate) || null;
    const t = createdDate ? Date.parse(createdDate) : NaN;
    const rank = Number.isNaN(t) ? -Number.MAX_VALUE : t;
    if (!latest || rank > latestTime) {
      latest = { fileName: text(r.pdfFileName) || 'ACH Form.pdf', downloadUrl, versionId: text(r.pdfVersionId) || null, createdDate };
      latestTime = rank;
    }
  }
  return latest;
}

/** GET /ach/subcontractor/v1/?accountId= → latest bank details (or null) + latest ACH form PDF. */
export async function fetchAch(accountId) {
  const data = await sfGet('/ach/subcontractor/v1/', { accountId }, 'Unable to load your bank details.');
  const form = (data.achForms ?? []).find((r) => text(r?.accountNumber));
  if (!form) return null;
  const pdf = latestAchPdf(data.achPdfs ?? []);
  return {
    bankName: text(form.bankName),
    accountHolderName: text(data.subcontractorName),
    accountType: 'Bank Account',
    accountNumber: text(form.accountNumber),
    routingNumber: text(form.routingNumber),
    generatedAt: pdf?.createdDate ?? null,
    pdf,
  };
}

/** POST /ach/v1/ { accountId, bankName, accountNumber, confirmAccountNumber, routingNumber } */
export async function saveAch(accountId, { bankName, accountNumber, confirmAccountNumber, routingNumber }) {
  if (!bankName.trim()) throw new Error('Please enter the bank name.');
  if (!/^\d{4,17}$/.test(accountNumber)) throw new Error('Please enter a valid account number (4–17 digits).');
  if (accountNumber !== confirmAccountNumber) throw new Error('Account numbers do not match.');
  if (!new RegExp(`^\\d{${ROUTING_NUMBER_LENGTH}}$`).test(routingNumber)) throw new Error(`Please enter a valid ${ROUTING_NUMBER_LENGTH}-digit routing number.`);
  return sfSendOk('POST', '/ach/v1/', { accountId, bankName: bankName.trim(), accountNumber, confirmAccountNumber, routingNumber }, 'Unable to save your bank details. Please try again.');
}

/** Downloads the ACH form PDF (ContentVersion VersionData needs the API token, so it goes through the server). */
export function downloadAchPdf(pdf) {
  const path = pdf.versionId
    ? `/services/data/${SF_API_VERSION}/sobjects/ContentVersion/${encodeURIComponent(pdf.versionId)}/VersionData`
    : pdf.downloadUrl;
  return sfDownload(path);
}

export const maskAccount = (n = '') => (n.length > 4 ? `•••• ${n.slice(-4)}` : n);
