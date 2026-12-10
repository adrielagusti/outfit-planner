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
 * Checks whether the outer 2px border of the image is already plain white (≥ 85% near-white pixels),
 * e.g. online store screenshots or already-cutout photos.
 */
async function hasPlainWhiteBackground(blob: Blob): Promise<boolean> {
  const size = 64;
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return false;
  }
  ctx.drawImage(bitmap, 0, 0, size, size);
  bitmap.close();

  const { data } = ctx.getImageData(0, 0, size, size);
  let checked = 0;
  let white = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x >= 2 && x < size - 2 && y >= 2 && y < size - 2) continue;
      const idx = (y * size + x) * 4;
      const r = data[idx] ?? 0;
      const g = data[idx + 1] ?? 0;
      const b = data[idx + 2] ?? 0;
      checked++;
      if (r >= 240 && g >= 240 && b >= 240) white++;
    }
  }
  return checked > 0 && white / checked >= 0.85;
}

export interface PreparedPhoto {
  blob: Blob;
  bgRemoved: boolean;
  alreadyWhite: boolean;
}

/**
 * Automatically removes the background in-browser (WASM, $0) and composites onto white (#ffffff),
 * unless the photo already has a plain white background.
 */
export async function prepareItemPhoto(file: File): Promise<PreparedPhoto> {
  const preScaled = await compressImage(file, 1024, 0.9);
  if (await hasPlainWhiteBackground(preScaled)) {
    return { blob: await compressImage(preScaled, 1024, 0.8), bgRemoved: false, alreadyWhite: true };
  }
  try {
    const { removeBackground } = await import('@imgly/background-removal');
    const cutout = await removeBackground(preScaled);
    const whiteBg = await compressImage(cutout, 1024, 0.8, '#ffffff');
    return { blob: whiteBg, bgRemoved: true, alreadyWhite: false };
  } catch {
    return { blob: await compressImage(preScaled, 1024, 0.8), bgRemoved: false, alreadyWhite: false };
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
