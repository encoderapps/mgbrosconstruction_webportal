import { MSA_TITLE, MSA_SECTIONS, msaIntro } from '@/data/msaText';

/**
 * Builds the signed Master Subcontract Agreement PDF.
 * Returns base64 (no data: prefix). jsPDF is loaded on demand to keep the main bundle small.
 */
export async function buildMsaPdfBase64({ companyName, signerName, title, signature, initials, signedDate }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'letter', compress: true });
  const margin = 60;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const pageBottom = doc.internal.pageSize.getHeight() - margin;
  let y = margin;

  const ensure = (h) => {
    if (y + h > pageBottom) {
      doc.addPage();
      y = margin;
    }
  };
  const paragraph = (text, { bold = false, size = 11, gap = 10 } = {}) => {
    doc.setFont('times', bold ? 'bold' : 'normal').setFontSize(size);
    const lines = doc.splitTextToSize(text, width);
    ensure(lines.length * size * 1.35);
    doc.text(lines, margin, y, { lineHeightFactor: 1.35 });
    y += lines.length * size * 1.35 + gap;
  };

  doc.setFont('times', 'bold').setFontSize(14);
  doc.text(MSA_TITLE, doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });
  y += 30;
  paragraph(msaIntro(companyName));
  MSA_SECTIONS.forEach(([heading, body], i) => paragraph(`${i + 1}. ${heading} ${body}`));

  ensure(170);
  y += 10;
  doc.setFont('times', 'bold').setFontSize(11).text('SUBCONTRACTOR', margin, y);
  y += 16;
  if (signature) doc.addImage(signature, 'PNG', margin, y, 180, 60, 'signature', 'FAST');
  if (initials) doc.addImage(initials, 'PNG', margin + 260, y, 90, 45, 'initials', 'FAST');
  y += 66;
  doc.setDrawColor(0).line(margin, y, margin + 200, y).line(margin + 260, y, margin + 370, y);
  y += 14;
  doc.setFont('times', 'normal').setFontSize(10);
  doc.text('Signature', margin, y).text('Initials', margin + 260, y);
  y += 22;
  doc.setFontSize(11);
  doc.text(`Name: ${signerName}`, margin, y);
  doc.text(`Title: ${title}`, margin, y + 16);
  doc.text(`Company: ${companyName}`, margin, y + 32);
  doc.text(`Date: ${signedDate}`, margin, y + 48);

  return doc.output('datauristring').split(',')[1];
}
