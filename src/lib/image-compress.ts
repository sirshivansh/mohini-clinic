/**
 * Client-side HTML5 Canvas image compressor for digital parchas / reports.
 * Shrinks a 4 MB phone camera photo to ~70-130 KB JPEG while keeping
 * handwritten prescriptions crisp and legible (safe for MongoDB Atlas M0).
 */
export const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface CompressedImage {
  dataUrl: string;
  mimeType: string;
  sizeKb: number;
}

export async function compressParchaImage(
  file: File,
  maxWidth = 1200,
  quality = 0.68
): Promise<CompressedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('File is too large (max 10 MB before compression).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image compression is not supported in this browser.');
    }

    // White background so transparent PNGs compress cleanly to JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64Part = dataUrl.split(',')[1] ?? '';
    const byteLength = Math.ceil((base64Part.length * 3) / 4);
    const sizeKb = Math.max(1, Math.round(byteLength / 1024));

    return {
      dataUrl,
      mimeType: 'image/jpeg',
      sizeKb,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
