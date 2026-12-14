import { Mail, ExternalLink } from 'lucide-react';
import { useContentStore } from '../store/useContentStore';
import { EditableText } from './EditableText';
import { ModeBurstBadge } from './ModeBurstBadge';

export function ContactFooterSection() {
  const shared = useContentStore((s) => s.doc.shared);

  return (
    <footer
      id="contact"
      className="relative z-10 mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-10 lg:pt-16"
    >
      <div className="glass-panel p-7 sm:p-10 lg:p-12">
        <div className="flex items-center gap-2.5">
          <ModeBurstBadge tone="primary" />
          <EditableText
            field={shared.contactEyebrow}
            as="p"
            className="text-sm font-semibold tracking-wide"
            style={{ color: 'var(--accent-ink)' }}
          />
        </div>
        <EditableText
          field={shared.contactHeading}
          as="h2"
          className="heading-theme mt-2.5 max-w-3xl text-2xl leading-[1.15] font-bold sm:text-4xl"
        />
        <div className="editorial-rule my-4" aria-hidden="true" />
        <EditableText
          field={shared.contactSubtitle}
          as="p"
          className="mt-3 max-w-xl text-base leading-relaxed"
          style={{ color: 'var(--ink-secondary)' }}
        />

        <div className="mt-7 flex flex-wrap items-center gap-3.5">
          <a
            href={`mailto:${shared.emailAddress}`}
            className="btn-primary-morph inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <EditableText field={shared.emailButtonLabel} />
          </a>

          {shared.githubUrl && (
            <a
              href={shared.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary-morph inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold"
            >
              <EditableText field={shared.githubLabel} />
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          {shared.linkedinUrl && (
            <a
              href={shared.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary-morph inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold"
            >
              <EditableText field={shared.linkedinLabel} />
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        <div
          className="mt-10 border-t pt-5 text-xs"
          style={{
            borderColor: 'var(--glass-border)',
            color: 'var(--ink-muted)',
          }}
        >
          <EditableText field={shared.footerNote} as="p" />
        </div>
      </div>
    </footer>
  );
}
