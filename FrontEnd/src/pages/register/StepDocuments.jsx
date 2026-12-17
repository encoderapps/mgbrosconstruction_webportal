import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Folder, Check, FileText } from 'lucide-react';
import { Button, FileUploadButton, GLTemplateModal, IconCircle, Input, Select } from '@/components/ui';
import { nextStep, prevStep, updateSection } from '@/store/slices/registrationSlice';
import { TAX_CLASSIFICATIONS } from '@/data/options';
import { readFileAsBase64, MAX_UPLOAD_MB } from '@/utils/file';
import StepCard, { StepActions } from './StepCard';

const DOCS = [
  { key: 'gl', name: 'General Liability Certificate (COI)', hint: 'ACORD 25 with MG Bros as additional insured', template: true, kind: 'policy' },
  { key: 'wc', name: "Workers' Comp Certificate", hint: 'Current workers compensation certificate', kind: 'policy' },
  { key: 'w9', name: 'W-9', hint: 'Signed IRS Form W-9', kind: 'w9' },
];

const TIN_PATTERN = /^(\d{2}-?\d{7}|\d{3}-?\d{2}-?\d{4})$/; // EIN or SSN

function validate(docs) {
  const errors = {};
  const set = (key, field, msg) => { (errors[key] ??= {})[field] = msg; };
  for (const { key, kind } of DOCS) {
    const d = docs[key];
    if (!d.base64) set(key, 'file', 'Please upload this document');
    if (kind === 'policy') {
      if (!d.insuranceCompany.trim()) set(key, 'insuranceCompany', 'Required');
      if (!d.policyNumber.trim()) set(key, 'policyNumber', 'Required');
      if (!d.effectiveDate) set(key, 'effectiveDate', 'Required');
      if (!d.expirationDate) set(key, 'expirationDate', 'Required');
      else if (d.effectiveDate && d.expirationDate <= d.effectiveDate) set(key, 'expirationDate', 'Must be after effective date');
    } else {
      if (!d.taxClassification) set(key, 'taxClassification', 'Required');
      if (!TIN_PATTERN.test(d.tin.trim())) set(key, 'tin', 'Enter a valid EIN (12-3456789) or SSN');
      if (!d.signedDate) set(key, 'signedDate', 'Required');
    }
  }
  if (!docs.gl.additionalInsured) set('gl', 'additionalInsured', 'MG Bros must be listed as additional insured');
  return errors;
}

export default function StepDocuments() {
  const dispatch = useDispatch();
  const docs = useSelector((s) => s.registration.data.documents);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [errors, setErrors] = useState({});

  const patch = (key, values) => {
    dispatch(updateSection({ section: 'documents', values: { [key]: { ...docs[key], ...values } } }));
    setErrors((e) => ({ ...e, [key]: { ...e[key], ...Object.fromEntries(Object.keys(values).map((k) => [k, undefined])), file: values.base64 ? undefined : e[key]?.file } }));
  };

  const onFile = async (key, file) => {
    try {
      const { fileName, mimeType, base64 } = await readFileAsBase64(file);
      patch(key, { fileName, mimeType, base64 });
    } catch (err) {
      setErrors((e) => ({ ...e, [key]: { ...e[key], file: err.message } }));
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validate(docs);
    setErrors(errs);
    if (!Object.keys(errs).length) dispatch(nextStep());
  };

  const field = (key, name, label, props = {}) => (
    <Input id={`${key}-${name}`} label={label} value={docs[key][name]} error={errors[key]?.[name]}
      onChange={(e) => patch(key, { [name]: e.target.value })} {...props} />
  );

  return (
    <StepCard icon={Folder} title="Compliance Documents" subtitle="Upload required insurance and tax documents.">
      <form onSubmit={onSubmit} noValidate>
        <div className="space-y-3">
          {DOCS.map((d) => {
            const doc = docs[d.key];
            const uploaded = Boolean(doc.base64);
            const err = errors[d.key] ?? {};
            return (
              <div key={d.key} className={`rounded-xl border bg-brand-50/50 p-4 ${err.file ? 'border-danger-200' : 'border-line'}`}>
                <div className="flex flex-wrap items-center gap-3">
                  <IconCircle icon={uploaded ? Check : FileText} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold">{d.name}</div>
                    <div className="truncate text-[13px] text-muted">
                      {uploaded ? <span className="inline-flex items-center gap-1"><Check size={12} /> {doc.fileName}</span> : `${d.hint} · PDF/JPG/PNG up to ${MAX_UPLOAD_MB} MB`}
                    </div>
                  </div>
                  {d.template && <Button variant="soft" size="sm" onClick={() => setTemplateOpen(true)}>View Template</Button>}
                  <FileUploadButton variant={uploaded ? 'outline' : 'primary'} onFile={(f) => onFile(d.key, f)}>
                    {uploaded ? 'Replace' : 'Upload'}
                  </FileUploadButton>
                </div>
                {err.file && <p className="mt-2 text-[13px] text-danger-600">{err.file}</p>}

                <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
                  {d.kind === 'policy' ? (
                    <>
                      {field(d.key, 'insuranceCompany', 'Insurance Company', { placeholder: 'e.g. Hartford Insurance' })}
                      {field(d.key, 'policyNumber', 'Policy Number', { placeholder: 'e.g. GL-582941' })}
                      {field(d.key, 'effectiveDate', 'Effective Date', { type: 'date' })}
                      {field(d.key, 'expirationDate', 'Expiration Date', { type: 'date' })}
                      {d.key === 'gl' && (
                        <div className="sm:col-span-2">
                          <label className="flex cursor-pointer items-center gap-3 text-sm">
                            <input type="checkbox" className="h-[18px] w-[18px] accent-brand-600" checked={doc.additionalInsured}
                              onChange={(e) => patch('gl', { additionalInsured: e.target.checked })} />
                            MG Bros Construction, Inc. is listed as Additional Insured
                          </label>
                          {err.additionalInsured && <p className="mt-1 text-[13px] text-danger-600">{err.additionalInsured}</p>}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <Select id="w9-taxClassification" label="Federal Tax Classification" placeholder="Select classification" options={TAX_CLASSIFICATIONS}
                        value={doc.taxClassification} error={err.taxClassification}
                        onChange={(e) => patch('w9', { taxClassification: e.target.value })} />
                      {field('w9', 'tin', 'Taxpayer Identification Number', { placeholder: 'EIN 12-3456789 or SSN' })}
                      {field('w9', 'signedDate', 'W-9 Signed Date', { type: 'date', max: new Date().toISOString().slice(0, 10) })}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <StepActions onBack={() => dispatch(prevStep())} />
      </form>
      <GLTemplateModal open={templateOpen} onClose={() => setTemplateOpen(false)} />
    </StepCard>
  );
}
