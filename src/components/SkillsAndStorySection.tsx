import { CheckCircle2 } from 'lucide-react';
import { useContentStore } from '../store/useContentStore';
import { useModeStore } from '../store/useModeStore';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { ModeBurstBadge } from './ModeBurstBadge';

export function SkillsAndStorySection() {
  const mode = useModeStore((s) => s.mode);
  const active = useContentStore((s) => s.doc.modes[mode]);

  return (
    <section
      id="skills"
      className="relative z-10 mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-10 lg:py-20"
    >
      {/* Capabilities / Toolkit */}
      <div className="glass-panel p-6 sm:p-8 lg:p-10">
        <div className="flex items-center gap-2.5">
          <ModeBurstBadge tone="highlight" />
          <EditableText
            field={active.skillsEyebrow}
            as="p"
            className="text-sm font-semibold tracking-wide"
            style={{ color: 'var(--accent-ink)' }}
          />
        </div>
        <EditableText
          field={active.skillsHeading}
          as="h2"
          className="heading-theme mt-2 text-2xl leading-[1.15] font-bold sm:text-3xl"
        />
        <div className="editorial-rule mt-4" aria-hidden="true" />

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {active.skillGroups.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border p-5"
              style={{ borderColor: 'var(--glass-border)' }}
            >
              <EditableText
                field={group.heading}
                as="h3"
                className="heading-theme text-lg font-bold"
              />
              <ul className="mt-4 space-y-2.5">
                {group.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: 'var(--accent-ink)' }}
                      aria-hidden="true"
                    />
                    <EditableText field={item} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Behind the Desk / Story */}
      <div
        id="about"
        className="grid items-center gap-8 lg:grid-cols-12"
      >
        <div className="glass-panel p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="flex items-center gap-2.5">
            <ModeBurstBadge tone="tertiary" />
            <EditableText
              field={active.aboutEyebrow}
              as="p"
              className="text-sm font-semibold tracking-wide"
              style={{ color: 'var(--accent-ink)' }}
            />
          </div>
          <EditableText
            field={active.aboutHeading}
            as="h2"
            className="heading-theme mt-2 text-2xl leading-[1.18] font-bold sm:text-3xl"
          />
          <div className="editorial-rule my-4" aria-hidden="true" />
          <EditableText
            field={active.aboutParagraphOne}
            as="p"
            className="mt-4 text-base leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          />
          <EditableText
            field={active.aboutParagraphTwo}
            as="p"
            className="mt-4 text-base leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          />
        </div>

        <div className="glass-panel overflow-hidden p-4 sm:p-5 lg:col-span-5">
          <div className="overflow-hidden rounded-xl">
            <EditableImage
              image={active.portraitImage}
              aspectClassName="aspect-square"
            />
          </div>
          <EditableText
            field={active.portraitCaption}
            as="p"
            className="mt-3 text-center text-sm"
            style={{ color: 'var(--ink-secondary)' }}
          />
        </div>
      </div>
    </section>
  );
}
