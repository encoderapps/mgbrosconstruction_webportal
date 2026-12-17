/** Small helpers shared by the Salesforce services (ported from the mobile app). */

export const toNumber = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[$,\s]/g, ''));
  return Number.isFinite(n) ? n : null;
};

export const text = (v) => (typeof v === 'string' ? v.trim() : '');

export function decodeHtmlEntities(s = '') {
  return s
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
}

export function htmlToPlainText(html = '') {
  return decodeHtmlEntities(
    String(html).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, ''),
  ).replace(/\n{3,}/g, '\n\n').trim();
}

/** ISO timestamp → YYYY-MM-DD (local). */
export function toLocalDate(ts) {
  if (!ts) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(ts)) return ts;
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const todayDate = () => toLocalDate(new Date().toISOString());

export function daysUntil(date, today = new Date()) {
  const [y, m, d] = date.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - base) / 86400000);
}

export const joinParts = (parts) => parts.map((p) => (p ?? '').toString().trim()).filter(Boolean).join(', ');

export const isSigned = (status = '') => /\bsigned\b/i.test(status) && !/\bnot\s+signed\b/i.test(status);

/** Base64 → Blob, then open or download in the browser. */
export function base64ToBlob(base64, mime = 'application/pdf') {
  const clean = String(base64).replace(/^data:[^,]*,/, '').replace(/\s/g, '');
  const bytes = Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
  return new Blob([bytes], { type: mime });
}

export function mimeFromName(name = '') {
  if (/\.png$/i.test(name)) return 'image/png';
  if (/\.jpe?g$/i.test(name)) return 'image/jpeg';
  return 'application/pdf';
}

export function openBlob(blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: fileName });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
