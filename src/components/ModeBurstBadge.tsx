import { useModeStore } from '../store/useModeStore';

type BurstTone = 'primary' | 'secondary' | 'tertiary' | 'highlight';

const TONE_VAR: Record<BurstTone, string> = {
  primary: 'var(--accent-primary)',
  secondary: 'var(--accent-secondary)',
  tertiary: 'var(--accent-tertiary)',
  highlight: 'var(--accent-highlight)',
};

export function ModeBurstBadge({ tone = 'primary' }: { tone?: BurstTone }) {
  const mode = useModeStore((s) => s.mode);
  const colorVar = TONE_VAR[tone];

  if (mode === 'it') {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border"
        style={{
          borderColor: colorVar,
          color: colorVar,
        }}
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: colorVar }}
        />
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 28 28"
      className="h-6 w-6 shrink-0"
      aria-hidden="true"
      style={{ color: colorVar }}
    >
      <path
        fill="currentColor"
        d="M14 1.5l2.6 5.7 6.1-1.6-1.6 6.1 5.7 2.6-5.7 2.6 1.6 6.1-6.1-1.6L14 27l-2.6-5.7-6.1 1.6 1.6-6.1-5.7-2.6 5.7-2.6-1.6-6.1 6.1 1.6z"
      />
      <circle cx="14" cy="14" r="3.6" fill="var(--bg-canvas)" />
    </svg>
  );
}
