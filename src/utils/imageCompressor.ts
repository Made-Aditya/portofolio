/**
 * Client-side image resizer & WebP compressor so uploaded artwork loads fast
 * and fits comfortably inside free Cloudflare KV / R2 storage.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1280,
  quality = 0.84
): Promise<{ blob: Blob; dataUrl: string }> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Could not decode selected image'));
      element.src = bitmapUrl;
    });

    const scale = Math.min(
      1,
      maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D canvas unavailable for image compression');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/webp', quality);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('WebP encoding failed'))),
        'image/webp',
        quality
      );
    });

    return { blob, dataUrl };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
