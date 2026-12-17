import { sfGet, sfSendOk } from './api';
import { text, toLocalDate, daysUntil } from '@/utils/salesforce';

export const EXPIRY_WARNING_DAYS = 60;

/** The four compliance documents, in display order (recordTypeName is what Salesforce expects on upload). */
export const DOCUMENT_TYPES = {
  w9: { label: 'W-9', title: 'W-9', description: 'Request for taxpayer identification', recordTypeName: 'W9', kind: 'w9' },
  generalLiability: { label: 'General Liability', title: 'General Liability (COI)', description: 'ACORD 25 certificate, MG Bros as additional insured', recordTypeName: 'COI - General Liability', kind: 'certificate' },
  workersComp: { label: "Workers' Comp", title: "Workers' Comp", description: 'Workers compensation certificate', recordTypeName: 'COI - Workers Comp', kind: 'certificate' },
  masterSubcontractAgreement: { label: 'Master Subcontract Agreement', title: 'Master Subcontract Agreement', description: 'Signed during registration', recordTypeName: 'Master Subcontract Agreement', kind: 'msa' },
};
export const DOCUMENT_ORDER = ['w9', 'generalLiability', 'workersComp', 'masterSubcontractAgreement'];

const TYPE_BY_API_NAME = {
  w9: 'w9',
  'coi - general liability': 'generalLiability',
  'coi - workers comp': 'workersComp',
  'master subcontract agreement': 'masterSubcontractAgreement',
  'master subcontractor agreement': 'masterSubcontractAgreement',
  msa: 'masterSubcontractAgreement',
};
const toType = (name) => TYPE_BY_API_NAME[(name ?? '').trim().toLowerCase()] ?? null;
const isCertificate = (type) => type === 'generalLiability' || type === 'workersComp';

function fileName(r) {
  const base = text(r.fileName) || text(r.name) || 'Document';
  const ext = text(r.fileExtension).replace(/^\./, '');
  return ext && !base.toLowerCase().endsWith(`.${ext.toLowerCase()}`) ? `${base}.${ext}` : base;
}

const toFile = (type, r) => ({
  id: r.id,
  fileName: fileName(r),
  contentBase64: text(r.fileContentBase64) || null,
  uploadedOn: toLocalDate(r.uploadedOn),
  uploadedBy: text(r.uploadedBy) || null,
  createdDate: r.createdDate ?? '',
  taxClassification: text(r.taxClassification) || null,
  taxId: text(r.taxId) || null,
  signedDate: r.signedDate || null,
  insuranceCompanyName: text(r.insuranceCompanyName) || null,
  policyNumber: text(r.policyNumber) || null,
  additionalInsured: r.additionalInsured ?? null,
  effectiveDate: r.effectiveDate || null,
  expirationDate: isCertificate(type) ? r.expirationDate || null : null,
});

/** { status: 'Valid' | 'Expiring Soon' | 'Expired' | 'Missing', message } — same rules as the mobile app. */
export function documentStatus(type, current, today = new Date()) {
  if (!current) return { status: 'Missing', message: `No ${DOCUMENT_TYPES[type].label} on file.` };
  if (!isCertificate(type)) return { status: 'Valid', message: 'Active' };
  if (!current.expirationDate) return { status: 'Expiring Soon', message: 'No expiration date on file' };
  const days = daysUntil(current.expirationDate, today);
  if (days < 0) return { status: 'Expired', message: `Expired on ${current.expirationDate}` };
  if (days <= EXPIRY_WARNING_DAYS) return { status: 'Expiring Soon', message: days === 0 ? 'Expires today' : `Expires in ${days} day${days === 1 ? '' : 's'}` };
  return { status: 'Valid', message: 'Active' };
}

/** GET /subcontractordocuments?accountId= → all 4 types (missing ones have current: null). */
export async function fetchComplianceDocuments(accountId) {
  const data = await sfGet('/subcontractordocuments', { accountId }, 'Unable to load documents.');
  const groups = new Map();
  for (const g of data.documents ?? []) {
    const type = toType(g.documentType ?? g.currentDocument?.recordTypeName);
    if (type && !groups.has(type)) groups.set(type, g);
  }
  const documents = DOCUMENT_ORDER.map((type) => {
    const g = groups.get(type);
    const current = g?.currentDocument ? toFile(type, g.currentDocument) : null;
    const previousVersions = (g?.previousVersions ?? [])
      .filter((r) => r.id !== g?.currentDocument?.id)
      .sort((x, y) => (y.createdDate ?? '').localeCompare(x.createdDate ?? ''))
      .map((r) => toFile(type, r));
    return { type, ...DOCUMENT_TYPES[type], current, previousVersions, ...documentStatus(type, current) };
  });
  return { documents, paperworkStatus: data.subsPaperworkMG ?? null };
}

/**
 * POST /subcontractordocumentupload
 * { accountId, recordTypeName, fileBase64, signedDate | effectiveDate+expirationDate, ...details }
 */
export async function uploadComplianceDocument(accountId, type, { fileBase64, signedDate, effectiveDate, expirationDate, taxClassification, taxId, insuranceCompanyName, policyNumber }) {
  const payload = { accountId, recordTypeName: DOCUMENT_TYPES[type].recordTypeName, fileBase64 };
  if (isCertificate(type)) Object.assign(payload, { effectiveDate, expirationDate });
  else Object.assign(payload, { signedDate });
  if (type === 'w9') Object.assign(payload, { taxClassification, taxId });
  if (type === 'generalLiability') Object.assign(payload, { glInsuranceCompanyName: insuranceCompanyName, glPolicyNumber: policyNumber });
  if (type === 'workersComp') Object.assign(payload, { wcInsuranceCompanyName: insuranceCompanyName, wcPolicyNumber: policyNumber });
  const data = await sfSendOk('POST', '/subcontractordocumentupload', payload, 'Unable to upload the document. Please try again.');
  return data.message || 'Document uploaded successfully.';
}

/** Which documents block the portal (expired certificates or anything missing). */
export function documentsToUpload(documents = []) {
  return {
    expired: documents.filter((d) => d.status === 'Expired').map((d) => d.type),
    missing: documents.filter((d) => d.status === 'Missing').map((d) => d.type),
  };
}

export function describeDocumentsToUpload({ expired, missing }) {
  const label = (types) => {
    const l = types.map((t) => DOCUMENT_TYPES[t].label);
    return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l.join('');
  };
  const reasons = [
    expired.length && `${label(expired)} ${expired.length === 1 ? 'has' : 'have'} expired`,
    missing.length && `${label(missing)} ${missing.length === 1 ? 'is' : 'are'} missing`,
  ].filter(Boolean);
  const toUpload = DOCUMENT_ORDER.filter((t) => expired.includes(t) || missing.includes(t));
  return `Your ${reasons.join(' and your ')}. Upload ${label(toUpload)} to open Purchase Orders, Bids, Projects, Invoices and Payment Settings.`;
}
