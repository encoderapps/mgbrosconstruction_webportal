import { useState } from 'react';
import { FileText, Download, Eye, TriangleAlert, Upload, History, CheckCircle2 } from 'lucide-react';
import { Button, GLTemplateModal, IconCircle, PageHeader, QueryState, StatusBadge } from '@/components/ui';
import useCompliance from '@/hooks/useCompliance';
import { base64ToBlob, mimeFromName, openBlob, downloadBlob } from '@/utils/salesforce';
import { formatDate } from '@/utils/format';
import UploadDocumentModal from './UploadDocumentModal';

const maskTaxId = (id) => (id ? `•••••${id.replace(/\D/g, '').slice(-4)}` : '—');

function fileActions(file) {
  if (!file?.contentBase64) return null;
  const blob = () => base64ToBlob(file.contentBase64, mimeFromName(file.fileName));
  return { view: () => openBlob(blob()), download: () => downloadBlob(blob(), file.fileName) };
}

function details(doc) {
  const c = doc.current;
  if (!c) return [];
  if (doc.kind === 'w9') return [['Tax Classification', c.taxClassification || '—'], ['Tax ID', maskTaxId(c.taxId)], ['Signed', formatDate(c.signedDate)]];
  if (doc.kind === 'msa') return [['Signed', formatDate(c.signedDate)], ['Uploaded', formatDate(c.uploadedOn)]];
  return [
    ['Insurer', c.insuranceCompanyName || '—'],
    ['Policy #', c.policyNumber || '—'],
    ...(doc.type === 'generalLiability' ? [['Additional Insured', c.additionalInsured == null ? '—' : c.additionalInsured ? 'Yes' : 'No']] : []),
    ['Effective', formatDate(c.effectiveDate)],
    ['Expires', formatDate(c.expirationDate)],
  ];
}

export default function Documents() {
  const { query, documents, locked, message } = useCompliance();
  const [uploadType, setUploadType] = useState(null);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [history, setHistory] = useState(null);
  const [notice, setNotice] = useState('');

  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title="Documents" subtitle="Keep your compliance documents current to maintain full portal access." backTo="/dashboard"
        actions={<Button variant="soft" size="sm" className="h-9" onClick={() => setTemplateOpen(true)}>View GL Template</Button>} />

      {locked && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-danger-200 bg-danger-50 px-5 py-4 text-[15px] font-semibold text-danger-600">
          <TriangleAlert size={20} className="shrink-0" /> {message}
        </div>
      )}
      {notice && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-success-200 bg-success-50 px-5 py-3 text-sm font-medium text-success-600">
          <CheckCircle2 size={18} /> {notice}
        </div>
      )}

      <QueryState query={query}>
        <div className="grid gap-4 md:grid-cols-2">
          {documents.map((d) => {
            const urgent = d.status === 'Expired' || d.status === 'Missing';
            const actions = fileActions(d.current);
            const canUpload = d.kind === 'certificate' || !d.current;
            return (
              <div key={d.type} className={`card flex flex-col p-5 ${urgent ? 'border-danger-200 bg-[#FFF8F8]' : ''}`}>
                <div className="flex items-start gap-3">
                  <IconCircle icon={FileText} />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[16px] font-semibold leading-tight">{d.title}</h3>
                    <p className="mt-0.5 text-[13px] text-muted">{d.current ? d.current.fileName : d.description}</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                {d.current ? (
                  <dl className="mt-4 space-y-2 text-sm">
                    {details(d).map(([k, val]) => (
                      <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="truncate text-ink">{val}</dd></div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-4 text-sm text-danger-600">{d.message}</p>
                )}
                <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
                  {actions && <Button variant="outline" size="sm" icon={Eye} className="h-9 flex-1" onClick={actions.view}>View</Button>}
                  {actions && <Button variant="outline" size="sm" icon={Download} className="h-9 flex-1" onClick={actions.download}>Download</Button>}
                  {canUpload && (
                    <Button variant={urgent ? 'primary' : 'soft'} size="sm" icon={Upload} className="h-9 flex-1" onClick={() => { setNotice(''); setUploadType(d.type); }}>
                      {d.current ? 'Upload New' : 'Upload'}
                    </Button>
                  )}
                  {d.previousVersions.length > 0 && (
                    <Button variant="ghost" size="sm" icon={History} className="h-9" onClick={() => setHistory(history === d.type ? null : d.type)}>
                      {d.previousVersions.length} previous
                    </Button>
                  )}
                </div>
                {history === d.type && (
                  <ul className="mt-3 divide-y divide-line rounded-lg border border-line text-sm">
                    {d.previousVersions.map((p) => {
                      const a = fileActions(p);
                      return (
                        <li key={p.id} className="flex items-center gap-3 px-3 py-2">
                          <span className="min-w-0 flex-1 truncate">{p.fileName}</span>
                          <span className="text-xs text-muted">{formatDate(p.uploadedOn)}</span>
                          {a && <button className="link text-xs" onClick={a.download}>Download</button>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </QueryState>

      <UploadDocumentModal type={uploadType} onClose={(ok) => { setUploadType(null); if (ok) setNotice('Document uploaded successfully.'); }} />
      <GLTemplateModal open={templateOpen} onClose={() => setTemplateOpen(false)} />
    </div>
  );
}
