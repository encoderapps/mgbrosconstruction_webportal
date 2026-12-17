import { useEffect, useState } from 'react';
import { CircleAlert, FileCheck2, Upload } from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/ui';
import { useUploadDocumentMutation } from '@/store/portalApi';
import { DOCUMENT_TYPES } from '@/services/documentService';
import { TAX_CLASSIFICATIONS } from '@/data/options';
import { readFileAsBase64, MAX_UPLOAD_MB } from '@/utils/file';
import { todayDate } from '@/utils/salesforce';

const TIN = /^(\d{2}-?\d{7}|\d{3}-?\d{2}-?\d{4})$/;

/** POST /subcontractordocumentupload — a new copy becomes the current one. */
export default function UploadDocumentModal({ type, onClose }) {
  const info = type ? DOCUMENT_TYPES[type] : null;
  const [file, setFile] = useState(null);
  const [v, setV] = useState({});
  const [error, setError] = useState('');
  const [upload, { isLoading }] = useUploadDocumentMutation();

  useEffect(() => { setFile(null); setV({}); setError(''); }, [type]);

  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); setError(''); };

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try { setFile(await readFileAsBase64(f)); setError(''); } catch (err) { setError(err.message); }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please choose a file.');
    if (info.kind === 'certificate') {
      if (!v.insuranceCompanyName?.trim() || !v.policyNumber?.trim()) return setError('Enter the insurance company and policy number.');
      if (!v.effectiveDate || !v.expirationDate) return setError('Enter the effective and expiration dates.');
      if (v.expirationDate <= v.effectiveDate) return setError('The expiration date must be after the effective date.');
    } else if (!v.signedDate) return setError('Enter the signed date.');
    if (info.kind === 'w9') {
      if (!v.taxClassification) return setError('Select the tax classification.');
      if (!TIN.test((v.taxId ?? '').trim())) return setError('Enter a valid EIN (12-3456789) or SSN.');
    }
    const result = await upload({ type, fileBase64: file.base64, ...v, taxId: v.taxId?.trim() });
    if (result.error) setError(result.error.message);
    else onClose(true);
  };

  return (
    <Modal open={Boolean(type)} onClose={() => onClose(false)} title={info ? `Upload ${info.title}` : ''}
      footer={<>
        <Button variant="outline" size="sm" className="h-9" onClick={() => onClose(false)}>Cancel</Button>
        <Button size="sm" className="h-9" type="submit" form="upload-doc-form" disabled={isLoading}>{isLoading ? 'Uploading…' : 'Upload'}</Button>
      </>}>
      {info && (
        <form id="upload-doc-form" onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          {error && (
            <div className="flex gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2.5 text-[13px] text-danger-600 sm:col-span-2">
              <CircleAlert size={16} className="mt-px shrink-0" /> {error}
            </div>
          )}
          <label className="flex cursor-pointer flex-col gap-1 rounded-lg border border-dashed border-brand-300 bg-field px-4 py-4 hover:border-brand-500 sm:col-span-2">
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={onFile} />
            {file ? (
              <span className="flex items-center gap-2 text-sm font-semibold text-success-600"><FileCheck2 size={18} /> {file.fileName}</span>
            ) : (
              <>
                <Upload size={18} />
                <span className="text-sm font-bold">Choose file</span>
                <span className="text-xs text-muted">PDF, JPG or PNG up to {MAX_UPLOAD_MB} MB</span>
              </>
            )}
          </label>
          {info.kind === 'certificate' && (
            <>
              <Input id="d-ins" label="Insurance Company" value={v.insuranceCompanyName ?? ''} onChange={set('insuranceCompanyName')} />
              <Input id="d-pol" label="Policy Number" value={v.policyNumber ?? ''} onChange={set('policyNumber')} />
              <Input id="d-eff" label="Effective Date" type="date" value={v.effectiveDate ?? ''} onChange={set('effectiveDate')} />
              <Input id="d-exp" label="Expiration Date" type="date" value={v.expirationDate ?? ''} onChange={set('expirationDate')} />
            </>
          )}
          {info.kind === 'w9' && (
            <>
              <Select id="d-tax" label="Tax Classification" placeholder="Select" options={TAX_CLASSIFICATIONS} value={v.taxClassification ?? ''} onChange={set('taxClassification')} />
              <Input id="d-tin" label="Tax ID (EIN / SSN)" placeholder="12-3456789" value={v.taxId ?? ''} onChange={set('taxId')} />
            </>
          )}
          {info.kind !== 'certificate' && (
            <Input id="d-signed" label="Signed Date" type="date" max={todayDate()} value={v.signedDate ?? ''} onChange={set('signedDate')} />
          )}
        </form>
      )}
    </Modal>
  );
}
