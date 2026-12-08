import { Sparkles, Cpu } from 'lucide-react';
import { useContentStore } from '../store/useContentStore';
import { useModeStore } from '../store/useModeStore';
import { EditableText } from './EditableText';

export function HeroSection() {
  const mode = useModeStore((s) => s.mode);
  const active = useContentStore((s) => s.doc.modes[mode]);

  return (
    <section
      id="top"
      className="relative z-10 mx-auto max-w-7xl px-4 pt-6 pb-16 sm:px-6 lg:min-h-[84vh] lg:px-10 lg:pt-12 lg:pb-24"
    >
      {/* Mobile viewport window so the 3D pixel character & screens are clearly visible above the card */}
      <div className="pointer-events-none h-64 sm:h-80 lg:hidden" aria-hidden="true" />

      <div className="grid items-end gap-8 lg:min-h-[68vh] lg:grid-cols-12 lg:items-center">
        {/* Left Glassmorphic Hero Card */}
        <div className="glass-panel p-6 sm:p-8 lg:col-span-6 xl:col-span-5">
          <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold tag-chip">
            {mode === 'creative' ? (
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <EditableText field={active.badge} />
          </div>

          <EditableText
            field={active.heroTitle}
            as="h1"
            className="heading-theme text-3xl leading-[1.14] font-bold sm:text-4xl xl:text-[2.65rem]"
          />

          <div className="mode-signature-bar my-5 h-1.5 w-24" aria-hidden="true" />

          <EditableText
            field={active.heroSubtitle}
            as="p"
            className="max-w-prose text-base leading-relaxed sm:text-lg"
            style={{ color: 'var(--ink-secondary)' }}
          />

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#work"
              className="btn-primary-morph inline-flex items-center justify-center px-5 py-3 text-sm font-semibold"
            >
              <EditableText field={active.primaryCtaLabel} />
            </a>
            <a
              href="#contact"
              className="btn-secondary-morph inline-flex items-center justify-center px-5 py-3 text-sm font-semibold"
            >
              <EditableText field={active.secondaryCtaLabel} />
            </a>
          </div>
        </div>

        {/* Right Open Framing Stage for the 3D Pixel Character, Monitor & Laptop */}
        <div className=" flex justify-end lg:col-span-6 lg:min-h-[460px] lg:items-end xl:col-span-7">
          <div className="glass-panel inline-flex items-center gap-2.5 px-4 py-2 text-sm">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: 'var(--accent-primary)' }}
              aria-hidden="true"
            />
            <EditableText field={active.sceneCaption} />
          </div>
        </div>
      </div>
    </section>
  );
}
