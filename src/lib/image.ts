/**
 * Resize + re-encode an image in the browser before upload.
 * Phone photos are 3–8 MB; this brings them to ~100–250 KB WebP.
 * Pass `background` (e.g. '#ffffff') when compositing transparent cutouts.
 */
export async function compressImage(
  file: Blob,
  maxSize = 1024,
  quality = 0.8,
  background?: string,
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image encoding failed'))), 'image/webp', quality),
  );
}

/**
 * Automatically removes the background in-browser (WASM, $0) and composites onto white (#ffffff).
 * Pre-scales large phone photos to 1024px first for speed/memory, and falls back gracefully on error.
 */
export async function prepareItemPhoto(file: File): Promise<{ blob: Blob; bgRemoved: boolean }> {
  const preScaled = await compressImage(file, 1024, 0.9);
  try {
    const { removeBackground } = await import('@imgly/background-removal');
    const cutout = await removeBackground(preScaled);
    const whiteBg = await compressImage(cutout, 1024, 0.8, '#ffffff');
    return { blob: whiteBg, bgRemoved: true };
  } catch {
    return { blob: await compressImage(preScaled, 1024, 0.8), bgRemoved: false };
  }
}

/** Converts a Blob to a raw base64 string (without the `data:...;base64,` prefix). */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read image'));
    reader.readAsDataURL(blob);
  });
}
