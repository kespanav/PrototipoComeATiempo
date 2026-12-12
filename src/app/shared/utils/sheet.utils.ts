import { readImageAsDataUrl } from './image.utils';

/** Enough detail to read handwriting without sending a huge photo. */
const PHOTO_SIDE = 1600;
const MAX_PDF_MB = 3;

const isPdf = (file: File): boolean => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

/** Photo (reduced) or PDF (as it is) of a sheet, ready to be sent as a dataURL. */
export async function readSheetAsDataUrl(file: File): Promise<string> {
  if (!isPdf(file)) return readImageAsDataUrl(file, PHOTO_SIDE);
  if (file.size > MAX_PDF_MB * 1024 * 1024) throw new Error(`El PDF pesa más de ${MAX_PDF_MB} MB. Sube uno más liviano o una foto de la hoja.`);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el PDF.'));
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, 'data:application/pdf;base64,'));
    reader.readAsDataURL(file);
  });
}
