import { Palette, Terminal } from 'lucide-react';
import { useContentStore } from '../store/useContentStore';
import { useModeStore } from '../store/useModeStore';
import { EditableText } from './EditableText';

export function ModeSwitcher() {
  const mode = useModeStore((s) => s.mode);
  const setMode = useModeStore((s) => s.setMode);
  const announcement = useModeStore((s) => s.announcement);
  const shared = useContentStore((s) => s.doc.shared);

  return (
    <div className="flex items-center gap-2.5">
      <EditableText
        field={shared.switcherHint}
        as="span"
        className="hidden text-xs font-medium opacity-75 xl:inline"
      />
      <div
        role="group"
        aria-label="Portfolio Theme Mode"
        className="glass-panel-strong inline-flex items-center gap-1 p-1"
        style={{ borderRadius: 'var(--pill-radius)' }}
      >
        <button
          type="button"
          onClick={() => setMode('creative')}
          aria-pressed={mode === 'creative'}
          className={`inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
            mode === 'creative' ? 'btn-primary-morph shadow-sm' : 'opacity-75 hover:opacity-100'
          }`}
          style={{ borderRadius: 'var(--pill-radius)' }}
        >
          <Palette className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <EditableText field={shared.creativeModeLabel} />
        </button>

        <button
          type="button"
          onClick={() => setMode('it')}
          aria-pressed={mode === 'it'}
          className={`inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
            mode === 'it' ? 'btn-primary-morph shadow-sm' : 'opacity-75 hover:opacity-100'
          }`}
          style={{ borderRadius: 'var(--pill-radius)' }}
        >
          <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <EditableText field={shared.itModeLabel} />
        </button>
      </div>

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
