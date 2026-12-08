import { useRef, useState } from 'react';
import { ImagePlus, Link2 } from 'lucide-react';
import type { ImageAsset } from '../types/portfolio';
import { ARTWORK_PRESETS } from '../utils/artworkPresets';
import { compressImageFile } from '../utils/imageCompressor';

interface ImageEditorFieldProps {
  label: string;
  image: ImageAsset;
  cloudUploadAvailable: boolean;
  onChange: (next: ImageAsset) => void;
}

const PRESET_ENTRIES = Object.entries(ARTWORK_PRESETS) as Array<
  [keyof typeof ARTWORK_PRESETS, string]
>;

export function ImageEditorField({
  label,
  image,
  cloudUploadAvailable,
  onChange,
}: ImageEditorFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  const handleFileSelect = async (file: File) => {
    setUploading(true);
    setStatusNote('Optimizing image to WebP...');
    try {
      const { blob, dataUrl } = await compressImageFile(file);

      if (cloudUploadAvailable) {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'image/webp' },
          body: blob,
        });
        if (res.ok) {
          const payload = (await res.json()) as { url?: string; storage?: string };
          if (payload.url) {
            onChange({ ...image, src: payload.url });
            setStatusNote(`Uploaded to Cloudflare (${payload.storage ?? 'cloud'}).`);
            return;
          }
        }
      }

      // Seamless fallback: store compact WebP directly inside the PortfolioDocument
      onChange({ ...image, src: dataUrl });
      setStatusNote(
        `Embedded compressed WebP (${Math.round(blob.size / 1024)} KB).`
      );
    } catch (err) {
      setStatusNote(
        err instanceof Error ? err.message : 'Could not process image.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="rounded-xl border p-3.5"
      style={{ borderColor: 'var(--glass-border)' }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold">{label}</span>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="btn-primary-morph inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          {uploading ? 'Processing...' : 'Upload Image'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFileSelect(file);
            e.target.value = '';
          }}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-12">
        <div
          className="overflow-hidden rounded-lg border sm:col-span-4"
          style={{ borderColor: 'var(--glass-border)' }}
        >
          <img
            src={image.src}
            alt={image.alt}
            className="aspect-[4/3] h-full w-full object-cover"
          />
        </div>

        <div className="space-y-2 sm:col-span-8">
          <label className="block text-[11px] font-medium">
            <span className="mb-1 inline-flex items-center gap-1 opacity-80">
              <Link2 className="h-3 w-3" /> Image URL or Data Source
            </span>
            <input
              type="text"
              value={image.src.startsWith('data:') ? '(Embedded Artwork / WebP)' : image.src}
              onChange={(e) => {
                const val = e.target.value;
                if (!val.startsWith('(Embedded')) {
                  onChange({ ...image, src: val });
                }
              }}
              placeholder="https://..."
              style={{
                borderColor: 'var(--glass-border)',
                backgroundColor: 'var(--bg-canvas)',
              }}
              className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
            />
          </label>

          <label className="block text-[11px] font-medium">
            <span className="mb-1 block opacity-80">Accessible Alt Description</span>
            <input
              type="text"
              value={image.alt}
              onChange={(e) => onChange({ ...image, alt: e.target.value })}
              style={{
                borderColor: 'var(--glass-border)',
                backgroundColor: 'var(--bg-canvas)',
              }}
              className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
            />
          </label>

          <label className="block text-[11px] font-medium">
            <span className="mb-1 block opacity-80">Built-In Studio / Tech Presets</span>
            <select
              value=""
              onChange={(e) => {
                const key = e.target.value as keyof typeof ARTWORK_PRESETS;
                if (key && ARTWORK_PRESETS[key]) {
                  onChange({ ...image, src: ARTWORK_PRESETS[key] });
                }
              }}
              style={{
                borderColor: 'var(--glass-border)',
                backgroundColor: 'var(--bg-canvas)',
              }}
              className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
            >
              <option value="">Choose a built-in illustration...</option>
              {PRESET_ENTRIES.map(([presetKey]) => (
                <option key={presetKey} value={presetKey}>
                  {presetKey}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {statusNote && (
        <p className="mt-2 text-[11px]" style={{ color: 'var(--accent-primary)' }}>
          {statusNote}
        </p>
      )}
    </div>
  );
}
