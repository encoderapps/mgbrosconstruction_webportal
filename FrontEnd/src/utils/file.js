export const MAX_UPLOAD_MB = 3;
export const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

/** Reads a File → { fileName, mimeType, size, base64 } (base64 without the data: prefix). */
export function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    if (!ACCEPTED_TYPES.includes(file.type)) return reject(new Error('Please upload a PDF, JPG or PNG file.'));
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return reject(new Error(`File must be ${MAX_UPLOAD_MB} MB or smaller.`));
    const reader = new FileReader();
    reader.onload = () => resolve({
      fileName: file.name,
      mimeType: file.type,
      size: file.size,
      base64: String(reader.result).split(',')[1] ?? '',
    });
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.readAsDataURL(file);
  });
}

export const stripDataUrl = (dataUrl) => (dataUrl ? dataUrl.split(',')[1] ?? '' : '');
