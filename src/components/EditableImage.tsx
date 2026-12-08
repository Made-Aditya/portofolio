import type { ImageAsset } from '../types/portfolio';

interface EditableImageProps {
  image: ImageAsset;
  className?: string;
  aspectClassName?: string;
}

export function EditableImage({
  image,
  className = '',
  aspectClassName = 'aspect-[4/3]',
}: EditableImageProps) {
  return (
    <div
      className={`relative overflow-hidden ${aspectClassName}`}
      style={{ backgroundColor: 'var(--bg-canvas-alt)' }}
    >
      <img
        src={image.src}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-cover transition-transform duration-500 ${className}`}
      />
    </div>
  );
}
