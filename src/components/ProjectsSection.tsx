import { useEffect, useState } from 'react';
import { ExternalLink, Eye, X } from 'lucide-react';
import { useContentStore } from '../store/useContentStore';
import { useModeStore } from '../store/useModeStore';
import type { ProjectItem } from '../types/portfolio';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { ModeBurstBadge } from './ModeBurstBadge';

export function ProjectsSection() {
  const mode = useModeStore((s) => s.mode);
  const active = useContentStore((s) => s.doc.modes[mode]);
  const modalCloseLabel = useContentStore((s) => s.doc.shared.modalCloseLabel);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  // Close modal if mode changes or Escape pressed
  useEffect(() => {
    setSelectedProject(null);
  }, [mode]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="work"
      className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24"
    >
      <div className="glass-panel mb-10 p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <ModeBurstBadge tone="secondary" />
          <EditableText
            field={active.projectsEyebrow}
            as="p"
            className="text-sm font-semibold tracking-wide"
            style={{ color: 'var(--accent-ink)' }}
          />
        </div>
        <EditableText
          field={active.projectsHeading}
          as="h2"
          className="heading-theme mt-2.5 text-2xl leading-[1.15] font-bold sm:text-3xl lg:text-4xl"
        />
        <div className="editorial-rule my-4" aria-hidden="true" />
        <EditableText
          field={active.projectsIntro}
          as="p"
          className="max-w-2xl text-base leading-relaxed"
          style={{ color: 'var(--ink-secondary)' }}
        />
      </div>

      {active.projects.length === 0 ? (
        <div className="glass-panel p-10 text-center">
          <EditableText
            field={active.projectsEmptyMessage}
            as="p"
            className="text-base"
            style={{ color: 'var(--ink-secondary)' }}
          />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {active.projects.map((project) => (
            <article
              key={project.id}
              className="glass-panel group flex flex-col overflow-hidden"
            >
              {/* Discipline-aware top chrome in IT mode vs clean frame in Creative */}
              {mode === 'it' && (
                <div
                  className="flex items-center justify-between border-b px-4 py-2 text-xs"
                  style={{
                    borderColor: 'var(--glass-border)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <EditableText field={project.category} />
                  <EditableText field={project.year} />
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="cursor-pointer text-left"
              >
                <EditableImage
                  image={project.image}
                  className="group-hover:scale-[1.03]"
                />
              </button>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                {mode === 'creative' && (
                  <div
                    className="mb-2 flex items-center justify-between text-xs font-medium"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    <EditableText field={project.category} />
                    <EditableText field={project.year} />
                  </div>
                )}

                <EditableText
                  field={project.title}
                  as="h3"
                  className="heading-theme text-xl font-bold"
                />

                <EditableText
                  field={project.summary}
                  as="p"
                  className="mt-2.5 flex-1 text-sm leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                />

                {project.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="tag-chip px-2.5 py-0.5 text-xs font-medium"
                      >
                        <EditableText field={tag} />
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <EditableText field={active.inspectButtonLabel} />
                  </button>

                  {project.primaryLinkUrl && (
                    <a
                      href={project.primaryLinkUrl}
                      className="inline-flex items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline"
                      style={{ color: 'var(--accent-ink)' }}
                    >
                      <EditableText field={project.primaryLinkLabel} />
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Accessible Project Lightbox / Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'var(--modal-scrim)' }}
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="glass-panel-strong max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <div
                  className="text-xs font-semibold"
                  style={{ color: 'var(--accent-ink)' }}
                >
                  <EditableText field={selectedProject.category} /> ·{' '}
                  <EditableText field={selectedProject.year} />
                </div>
                <EditableText
                  field={selectedProject.title}
                  as="h3"
                  className="heading-theme mt-1 text-2xl font-bold"
                />
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <EditableText field={modalCloseLabel} />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl">
              <EditableImage
                image={selectedProject.image}
                aspectClassName="aspect-[16/10]"
              />
            </div>

            <EditableText
              field={selectedProject.summary}
              as="p"
              className="mt-5 text-base font-medium leading-relaxed"
            />
            <EditableText
              field={selectedProject.detailBody}
              as="p"
              className="mt-3 text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            />

            {selectedProject.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {selectedProject.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="tag-chip px-3 py-1 text-xs font-medium"
                  >
                    <EditableText field={tag} />
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {selectedProject.primaryLinkUrl && (
                <a
                  href={selectedProject.primaryLinkUrl}
                  onClick={() => setSelectedProject(null)}
                  className="btn-primary-morph inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
                >
                  <EditableText field={selectedProject.primaryLinkLabel} />
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {selectedProject.secondaryLinkUrl && (
                <a
                  href={selectedProject.secondaryLinkUrl}
                  onClick={() => setSelectedProject(null)}
                  className="btn-secondary-morph inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
                >
                  <EditableText field={selectedProject.secondaryLinkLabel} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
