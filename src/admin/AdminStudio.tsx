import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CloudUpload,
  Download,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  normalizePortfolioDocument,
  useContentStore,
} from '../store/useContentStore';
import { useModeStore } from '../store/useModeStore';
import type {
  ModePortfolioContent,
  PortfolioDocument,
  PortfolioMode,
  ProjectItem,
} from '../types/portfolio';
import { ModeSwitcher } from '../components/ModeSwitcher';
import { ImageEditorField } from './ImageEditorField';
import { RichTextEditorField } from './RichTextEditorField';

type AdminTab =
  | 'shared'
  | 'creative-copy'
  | 'creative-projects'
  | 'it-copy'
  | 'it-projects';

interface SessionStatus {
  checked: boolean;
  apiReachable: boolean;
  authenticated: boolean;
  secretConfigured: boolean;
  totpRequired: boolean;
  kvConfigured: boolean;
  r2Configured: boolean;
}

function clone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

export default function AdminStudio() {
  const doc = useContentStore((s) => s.doc);
  const setDoc = useContentStore((s) => s.setDoc);
  const resetToDefault = useContentStore((s) => s.resetToDefault);
  const addProject = useContentStore((s) => s.addProject);
  const removeProject = useContentStore((s) => s.removeProject);
  const moveProject = useContentStore((s) => s.moveProject);

  const setMode = useModeStore((s) => s.setMode);

  const [activeTab, setActiveTab] = useState<AdminTab>('creative-copy');
  const [session, setSession] = useState<SessionStatus>({
    checked: false,
    apiReachable: false,
    authenticated: false,
    secretConfigured: false,
    totpRequired: false,
    kvConfigured: false,
    r2Configured: false,
  });

  const [passphrase, setPassphrase] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [localStudioUnlocked, setLocalStudioUnlocked] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/session', {
          headers: { Accept: 'application/json' },
        });
        const contentType = res.headers.get('Content-Type') ?? '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as Partial<SessionStatus>;
          if (!active) return;
          setSession({
            checked: true,
            apiReachable: true,
            authenticated: Boolean(data.authenticated),
            secretConfigured: Boolean(data.secretConfigured),
            totpRequired: Boolean(data.totpRequired),
            kvConfigured: Boolean(data.kvConfigured),
            r2Configured: Boolean(data.r2Configured),
          });
          return;
        }
      } catch {
        // Local Vite dev server without Pages Functions
      }
      if (active) {
        setSession((prev) => ({ ...prev, checked: true, apiReachable: false }));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Automatically sync preview theme mode when switching between Creative and IT tabs
  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    if (tab.startsWith('creative')) setMode('creative');
    if (tab.startsWith('it')) setMode('it');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passphrase, totpCode }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setAuthError(data.error ?? 'Invalid credentials.');
        return;
      }
      setPassphrase('');
      setTotpCode('');
      setSession((s) => ({ ...s, authenticated: true }));
    } catch {
      setAuthError('Could not reach /api/auth/login.');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors
    }
    setSession((s) => ({ ...s, authenticated: false }));
    setLocalStudioUnlocked(false);
  };

  const handlePublishCloud = async () => {
    setPublishing(true);
    setBannerMsg('');
    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        savedAt?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setBannerMsg(
          data.error ??
            'Saved locally in browser. Bind PORTFOLIO_KV on Cloudflare Pages to publish globally.'
        );
        return;
      }
      setBannerMsg(`Published live to Cloudflare KV at ${data.savedAt}!`);
    } catch {
      setBannerMsg(
        'Saved in your browser preview! Deploy to Cloudflare Pages with PORTFOLIO_KV bound to publish globally.'
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-content.json';
    a.click();
    URL.revokeObjectURL(url);
    setBannerMsg('Exported portfolio-content.json backup.');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = normalizePortfolioDocument(JSON.parse(text));
      setDoc(parsed, true);
      setBannerMsg('Imported portfolio JSON into Studio.');
    } catch {
      setBannerMsg('Invalid JSON file.');
    }
  };

  const updateShared = (
    updater: (shared: PortfolioDocument['shared']) => void
  ) => {
    const next = clone(doc);
    updater(next.shared);
    setDoc(next, true);
  };

  const updateModeCopy = (
    modeKey: PortfolioMode,
    updater: (m: ModePortfolioContent) => void
  ) => {
    const next = clone(doc);
    updater(next.modes[modeKey]);
    setDoc(next, true);
  };

  const updateProject = (
    modeKey: PortfolioMode,
    projectId: string,
    updater: (proj: ProjectItem) => void
  ) => {
    const next = clone(doc);
    const target = next.modes[modeKey].projects.find((p) => p.id === projectId);
    if (!target) return;
    updater(target);
    setDoc(next, true);
  };

  if (!session.checked) {
    return (
      <div className="atmosphere-backdrop flex min-h-screen items-center justify-center p-6">
        <div className="glass-panel p-8 text-sm font-medium">
          Checking Desk Control security status...
        </div>
      </div>
    );
  }

  const isUnlocked = session.authenticated || localStudioUnlocked;

  // Option A Security Unlock Gate
  if (!isUnlocked) {
    return (
      <div className="atmosphere-backdrop flex min-h-screen items-center justify-center p-4 sm:p-6">
        <div className="glass-panel-strong w-full max-w-md p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tag-chip px-3 py-1">
              <Lock className="h-3.5 w-3.5" />
              Desk Control · Option A Gate
            </div>
            <a href="/" className="text-xs font-semibold underline-offset-4 hover:underline">
              Back to Portfolio
            </a>
          </div>

          <h1 className="heading-theme text-2xl font-bold">
            Unlock Admin Studio
          </h1>
          <p
            className="mt-2 text-sm leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Edit every word (bold, italic, underline, normal, and curated fonts),
            swap or upload images, and add or remove Creative &amp; IT projects.
          </p>

          {session.apiReachable && session.secretConfigured ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <label className="block text-xs font-semibold">
                <span className="mb-1.5 block">Admin Passphrase (ADMIN_SECRET)</span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  style={{
                    borderColor: 'var(--glass-border)',
                    backgroundColor: 'var(--bg-canvas)',
                  }}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  placeholder="Enter your secret passphrase"
                />
              </label>

              {session.totpRequired && (
                <label className="block text-xs font-semibold">
                  <span className="mb-1.5 block">
                    6-Digit Authenticator Code (30s TOTP)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    style={{
                      borderColor: 'var(--glass-border)',
                      backgroundColor: 'var(--bg-canvas)',
                    }}
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm tracking-widest"
                    placeholder="000000"
                  />
                </label>
              )}

              {authError && (
                <p
                  className="text-xs font-semibold"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="btn-primary-morph w-full cursor-pointer py-3 text-sm font-semibold"
              >
                Unlock Studio
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <div
                className="rounded-xl border p-3.5 text-xs leading-relaxed"
                style={{
                  borderColor: 'var(--glass-border)',
                  color: 'var(--ink-secondary)',
                }}
              >
                {session.apiReachable
                  ? 'Cloudflare Pages detected, waiting for ADMIN_SECRET in Settings -> Environment variables. You can preview edits locally in this browser right now.'
                  : 'Local Vite Dev Mode detected: edits save immediately to your browser preview and can be exported/imported as JSON. Once deployed to Cloudflare Pages with ADMIN_SECRET, this screen locks automatically.'}
              </div>

              <button
                type="button"
                onClick={() => setLocalStudioUnlocked(true)}
                className="btn-primary-morph w-full cursor-pointer py-3 text-sm font-semibold"
              >
                Enter Local Studio Preview
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const renderModeCopyEditor = (modeKey: PortfolioMode) => {
    const m = doc.modes[modeKey];
    const modeLabel = modeKey === 'creative' ? 'Creative Design' : 'IT';
    return (
      <div className="space-y-4">
        <h2 className="heading-theme text-xl font-bold">
          {modeLabel} — Hero, Skills &amp; Story Copy
        </h2>

        <RichTextEditorField
          label="Hero Badge"
          value={m.badge}
          onChange={(v) => updateModeCopy(modeKey, (d) => (d.badge = v))}
        />
        <RichTextEditorField
          label="Hero Main Headline"
          value={m.heroTitle}
          multiline
          onChange={(v) => updateModeCopy(modeKey, (d) => (d.heroTitle = v))}
        />
        <RichTextEditorField
          label="Hero Subtitle"
          value={m.heroSubtitle}
          multiline
          onChange={(v) => updateModeCopy(modeKey, (d) => (d.heroSubtitle = v))}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <RichTextEditorField
            label="Primary CTA Button"
            value={m.primaryCtaLabel}
            onChange={(v) =>
              updateModeCopy(modeKey, (d) => (d.primaryCtaLabel = v))
            }
          />
          <RichTextEditorField
            label="Secondary CTA Button"
            value={m.secondaryCtaLabel}
            onChange={(v) =>
              updateModeCopy(modeKey, (d) => (d.secondaryCtaLabel = v))
            }
          />
        </div>

        <RichTextEditorField
          label="3D Pixel Desk Floating Caption"
          value={m.sceneCaption}
          onChange={(v) => updateModeCopy(modeKey, (d) => (d.sceneCaption = v))}
        />

        <hr style={{ borderColor: 'var(--glass-border)' }} />

        <h3 className="heading-theme text-lg font-bold">
          Projects Section Header
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <RichTextEditorField
            label="Projects Eyebrow"
            value={m.projectsEyebrow}
            onChange={(v) =>
              updateModeCopy(modeKey, (d) => (d.projectsEyebrow = v))
            }
          />
          <RichTextEditorField
            label="Project Inspect Button Label"
            value={m.inspectButtonLabel}
            onChange={(v) =>
              updateModeCopy(modeKey, (d) => (d.inspectButtonLabel = v))
            }
          />
        </div>
        <RichTextEditorField
          label="Projects Section Heading"
          value={m.projectsHeading}
          onChange={(v) =>
            updateModeCopy(modeKey, (d) => (d.projectsHeading = v))
          }
        />
        <RichTextEditorField
          label="Projects Intro Paragraph"
          value={m.projectsIntro}
          multiline
          onChange={(v) => updateModeCopy(modeKey, (d) => (d.projectsIntro = v))}
        />
        <RichTextEditorField
          label="Empty Projects Message"
          value={m.projectsEmptyMessage}
          onChange={(v) =>
            updateModeCopy(modeKey, (d) => (d.projectsEmptyMessage = v))
          }
        />

        <hr style={{ borderColor: 'var(--glass-border)' }} />

        <h3 className="heading-theme text-lg font-bold">
          Capabilities / Skill Groups
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <RichTextEditorField
            label="Skills Eyebrow"
            value={m.skillsEyebrow}
            onChange={(v) =>
              updateModeCopy(modeKey, (d) => (d.skillsEyebrow = v))
            }
          />
          <RichTextEditorField
            label="Skills Heading"
            value={m.skillsHeading}
            onChange={(v) =>
              updateModeCopy(modeKey, (d) => (d.skillsHeading = v))
            }
          />
        </div>

        {m.skillGroups.map((group, gIdx) => (
          <div
            key={group.id}
            className="space-y-3 rounded-xl border p-4"
            style={{ borderColor: 'var(--glass-border)' }}
          >
            <RichTextEditorField
              label={`Skill Group ${gIdx + 1} Heading`}
              value={group.heading}
              onChange={(v) =>
                updateModeCopy(modeKey, (d) => {
                  d.skillGroups[gIdx].heading = v;
                })
              }
            />
            {group.items.map((item, iIdx) => (
              <div key={iIdx} className="flex items-start gap-2">
                <div className="flex-1">
                  <RichTextEditorField
                    label={`Skill Bullet ${iIdx + 1}`}
                    value={item}
                    onChange={(v) =>
                      updateModeCopy(modeKey, (d) => {
                        d.skillGroups[gIdx].items[iIdx] = v;
                      })
                    }
                  />
                </div>
                <button
                  type="button"
                  title="Remove skill bullet"
                  onClick={() =>
                    updateModeCopy(modeKey, (d) => {
                      d.skillGroups[gIdx].items.splice(iIdx, 1);
                    })
                  }
                  className="btn-secondary-morph mt-2 cursor-pointer p-2"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateModeCopy(modeKey, (d) => {
                  d.skillGroups[gIdx].items.push({
                    html: 'New capability',
                    font: 'inherit',
                  });
                })
              }
              className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Skill Bullet
            </button>
          </div>
        ))}

        <hr style={{ borderColor: 'var(--glass-border)' }} />

        <h3 className="heading-theme text-lg font-bold">
          Story &amp; Portrait Image
        </h3>
        <RichTextEditorField
          label="Story Eyebrow"
          value={m.aboutEyebrow}
          onChange={(v) => updateModeCopy(modeKey, (d) => (d.aboutEyebrow = v))}
        />
        <RichTextEditorField
          label="Story Heading"
          value={m.aboutHeading}
          multiline
          onChange={(v) => updateModeCopy(modeKey, (d) => (d.aboutHeading = v))}
        />
        <RichTextEditorField
          label="Story Paragraph 1"
          value={m.aboutParagraphOne}
          multiline
          onChange={(v) =>
            updateModeCopy(modeKey, (d) => (d.aboutParagraphOne = v))
          }
        />
        <RichTextEditorField
          label="Story Paragraph 2"
          value={m.aboutParagraphTwo}
          multiline
          onChange={(v) =>
            updateModeCopy(modeKey, (d) => (d.aboutParagraphTwo = v))
          }
        />
        <ImageEditorField
          label={`${modeLabel} Portrait / Studio Illustration`}
          image={m.portraitImage}
          cloudUploadAvailable={
            session.authenticated &&
            (session.kvConfigured || session.r2Configured)
          }
          onChange={(img) =>
            updateModeCopy(modeKey, (d) => (d.portraitImage = img))
          }
        />
        <RichTextEditorField
          label="Portrait Caption"
          value={m.portraitCaption}
          onChange={(v) =>
            updateModeCopy(modeKey, (d) => (d.portraitCaption = v))
          }
        />
      </div>
    );
  };

  const renderProjectsEditor = (modeKey: PortfolioMode) => {
    const projects = doc.modes[modeKey].projects;
    const modeLabel = modeKey === 'creative' ? 'Creative Design' : 'IT';

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="heading-theme text-xl font-bold">
              {modeLabel} Projects ({projects.length})
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Add, remove, reorder, upload artwork, and style every text field.
            </p>
          </div>
          <button
            type="button"
            onClick={() => addProject(modeKey)}
            className="btn-primary-morph inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" /> Add {modeLabel} Project
          </button>
        </div>

        {projects.map((proj, index) => (
          <div
            key={proj.id}
            className="space-y-4 rounded-2xl border p-4 sm:p-5"
            style={{ borderColor: 'var(--glass-border)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="tag-chip px-2.5 py-0.5 text-xs font-semibold">
                Project #{index + 1}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title="Move Up"
                  disabled={index === 0}
                  onClick={() => moveProject(modeKey, proj.id, 'up')}
                  className="btn-secondary-morph cursor-pointer p-1.5 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Move Down"
                  disabled={index === projects.length - 1}
                  onClick={() => moveProject(modeKey, proj.id, 'down')}
                  className="btn-secondary-morph cursor-pointer p-1.5 disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeProject(modeKey, proj.id)}
                  className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1 px-2.5 py-1.5 text-xs font-semibold"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>

            <ImageEditorField
              label="Project Cover Image"
              image={proj.image}
              cloudUploadAvailable={
                session.authenticated &&
                (session.kvConfigured || session.r2Configured)
              }
              onChange={(img) =>
                updateProject(modeKey, proj.id, (p) => (p.image = img))
              }
            />

            <RichTextEditorField
              label="Project Title"
              value={proj.title}
              onChange={(v) =>
                updateProject(modeKey, proj.id, (p) => (p.title = v))
              }
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <RichTextEditorField
                label="Category / Discipline"
                value={proj.category}
                onChange={(v) =>
                  updateProject(modeKey, proj.id, (p) => (p.category = v))
                }
              />
              <RichTextEditorField
                label="Year"
                value={proj.year}
                onChange={(v) =>
                  updateProject(modeKey, proj.id, (p) => (p.year = v))
                }
              />
            </div>

            <RichTextEditorField
              label="Card Summary"
              value={proj.summary}
              multiline
              onChange={(v) =>
                updateProject(modeKey, proj.id, (p) => (p.summary = v))
              }
            />

            <RichTextEditorField
              label="Modal Full Description / Notes"
              value={proj.detailBody}
              multiline
              onChange={(v) =>
                updateProject(modeKey, proj.id, (p) => (p.detailBody = v))
              }
            />

            {/* Tags Manager */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Tags</span>
                <button
                  type="button"
                  onClick={() =>
                    updateProject(modeKey, proj.id, (p) => {
                      p.tags.push({ html: 'New Tag', font: 'inherit' });
                    })
                  }
                  className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 text-[11px] font-semibold"
                >
                  <Plus className="h-3 w-3" /> Add Tag
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {proj.tags.map((tag, tIdx) => (
                  <div key={tIdx} className="flex items-start gap-1.5">
                    <div className="flex-1">
                      <RichTextEditorField
                        label={`Tag ${tIdx + 1}`}
                        value={tag}
                        onChange={(v) =>
                          updateProject(modeKey, proj.id, (p) => {
                            p.tags[tIdx] = v;
                          })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      title="Delete tag"
                      onClick={() =>
                        updateProject(modeKey, proj.id, (p) => {
                          p.tags.splice(tIdx, 1);
                        })
                      }
                      className="btn-secondary-morph mt-2 cursor-pointer p-1.5"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <RichTextEditorField
                  label="Primary Link Label"
                  value={proj.primaryLinkLabel}
                  onChange={(v) =>
                    updateProject(modeKey, proj.id, (p) => (p.primaryLinkLabel = v))
                  }
                />
                <input
                  type="text"
                  aria-label="Primary Link URL"
                  value={proj.primaryLinkUrl}
                  onChange={(e) =>
                    updateProject(
                      modeKey,
                      proj.id,
                      (p) => (p.primaryLinkUrl = e.target.value)
                    )
                  }
                  placeholder="https://... or #contact"
                  style={{
                    borderColor: 'var(--glass-border)',
                    backgroundColor: 'var(--bg-canvas)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-2">
                <RichTextEditorField
                  label="Secondary Link Label"
                  value={proj.secondaryLinkLabel}
                  onChange={(v) =>
                    updateProject(
                      modeKey,
                      proj.id,
                      (p) => (p.secondaryLinkLabel = v)
                    )
                  }
                />
                <input
                  type="text"
                  aria-label="Secondary Link URL"
                  value={proj.secondaryLinkUrl}
                  onChange={(e) =>
                    updateProject(
                      modeKey,
                      proj.id,
                      (p) => (p.secondaryLinkUrl = e.target.value)
                    )
                  }
                  placeholder="https://... or #work"
                  style={{
                    borderColor: 'var(--glass-border)',
                    backgroundColor: 'var(--bg-canvas)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="atmosphere-backdrop min-h-screen px-4 py-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Studio Top Control Bar */}
        <header className="glass-panel-strong flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/"
              className="btn-secondary-morph inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> View Live Portfolio
            </a>
            <div>
              <h1 className="heading-theme text-base font-bold sm:text-lg">
                Desk Control — Live Portfolio Studio
              </h1>
              <p className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                Highlight any word and click B / I / U / Normal or pick a font.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ModeSwitcher />

            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublishCloud()}
              className="btn-primary-morph inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold disabled:opacity-50"
            >
              <CloudUpload className="h-4 w-4" />
              {publishing ? 'Publishing...' : 'Publish Live'}
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              title="Export JSON Backup"
              className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1 px-3 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="Import JSON Backup"
              className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1 px-3 py-2 text-xs font-semibold"
            >
              <Upload className="h-3.5 w-3.5" /> Import
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImportJson(file);
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={() => {
                resetToDefault();
                setBannerMsg('Reset portfolio content back to original defaults.');
              }}
              title="Reset to Factory Defaults"
              className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1 px-3 py-2 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Lock Studio"
              className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1 px-3 py-2 text-xs font-semibold"
            >
              <LogOut className="h-3.5 w-3.5" /> Lock
            </button>
          </div>
        </header>

        {bannerMsg && (
          <div
            role="status"
            className="glass-panel px-4 py-2.5 text-xs font-semibold"
            style={{ color: 'var(--accent-primary)' }}
          >
            {bannerMsg}
          </div>
        )}

        {/* Section Tabs */}
        <div className="glass-panel flex flex-wrap gap-2 p-2">
          {(
            [
              ['creative-copy', 'Creative Copy & Story'],
              ['creative-projects', `Creative Projects (${doc.modes.creative.projects.length})`],
              ['it-copy', 'IT Copy & Story'],
              ['it-projects', `IT Projects (${doc.modes.it.projects.length})`],
              ['shared', 'Navigation, Switcher & Contact'],
            ] as const
          ).map(([tabKey, tabLabel]) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => selectTab(tabKey)}
              className={`cursor-pointer px-3.5 py-2 text-xs font-semibold transition-all ${
                activeTab === tabKey
                  ? 'btn-primary-morph'
                  : 'opacity-75 hover:opacity-100'
              }`}
              style={{ borderRadius: 'var(--pill-radius)' }}
            >
              {tabLabel}
            </button>
          ))}
        </div>

        {/* Active Editor Workspace */}
        <main className="glass-panel p-5 sm:p-7">
          {activeTab === 'creative-copy' && renderModeCopyEditor('creative')}
          {activeTab === 'creative-projects' && renderProjectsEditor('creative')}
          {activeTab === 'it-copy' && renderModeCopyEditor('it')}
          {activeTab === 'it-projects' && renderProjectsEditor('it')}

          {activeTab === 'shared' && (
            <div className="space-y-4">
              <h2 className="heading-theme text-xl font-bold">
                Shared Identity, Navbar, Mode Switcher &amp; Contact
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <RichTextEditorField
                  label="Brand Name (Top Left)"
                  value={doc.shared.brandName}
                  onChange={(v) => updateShared((s) => (s.brandName = v))}
                />
                <RichTextEditorField
                  label="Brand Role Subtitle"
                  value={doc.shared.brandRole}
                  onChange={(v) => updateShared((s) => (s.brandRole = v))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <RichTextEditorField
                  label="Nav: Work Link"
                  value={doc.shared.navWorkLabel}
                  onChange={(v) => updateShared((s) => (s.navWorkLabel = v))}
                />
                <RichTextEditorField
                  label="Nav: Skills Link"
                  value={doc.shared.navSkillsLabel}
                  onChange={(v) => updateShared((s) => (s.navSkillsLabel = v))}
                />
                <RichTextEditorField
                  label="Nav: Story Link"
                  value={doc.shared.navAboutLabel}
                  onChange={(v) => updateShared((s) => (s.navAboutLabel = v))}
                />
                <RichTextEditorField
                  label="Nav: Contact Link"
                  value={doc.shared.navContactLabel}
                  onChange={(v) => updateShared((s) => (s.navContactLabel = v))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <RichTextEditorField
                  label="Creative Button Label"
                  value={doc.shared.creativeModeLabel}
                  onChange={(v) =>
                    updateShared((s) => (s.creativeModeLabel = v))
                  }
                />
                <RichTextEditorField
                  label="IT Button Label"
                  value={doc.shared.itModeLabel}
                  onChange={(v) => updateShared((s) => (s.itModeLabel = v))}
                />
                <RichTextEditorField
                  label="Mode Switcher Hint"
                  value={doc.shared.switcherHint}
                  onChange={(v) => updateShared((s) => (s.switcherHint = v))}
                />
              </div>

              <RichTextEditorField
                label="Project Modal Close Button Label"
                value={doc.shared.modalCloseLabel}
                onChange={(v) => updateShared((s) => (s.modalCloseLabel = v))}
              />

              <hr style={{ borderColor: 'var(--glass-border)' }} />

              <h3 className="heading-theme text-lg font-bold">
                Contact &amp; Footer
              </h3>
              <RichTextEditorField
                label="Contact Eyebrow"
                value={doc.shared.contactEyebrow}
                onChange={(v) => updateShared((s) => (s.contactEyebrow = v))}
              />
              <RichTextEditorField
                label="Contact Heading"
                value={doc.shared.contactHeading}
                multiline
                onChange={(v) => updateShared((s) => (s.contactHeading = v))}
              />
              <RichTextEditorField
                label="Contact Subtitle"
                value={doc.shared.contactSubtitle}
                multiline
                onChange={(v) => updateShared((s) => (s.contactSubtitle = v))}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <RichTextEditorField
                  label="Email CTA Button Label"
                  value={doc.shared.emailButtonLabel}
                  onChange={(v) => updateShared((s) => (s.emailButtonLabel = v))}
                />
                <label className="block rounded-xl border p-3.5 text-xs font-semibold" style={{ borderColor: 'var(--glass-border)' }}>
                  <span className="mb-2 block">Direct Email Address (mailto:)</span>
                  <input
                    type="email"
                    value={doc.shared.emailAddress}
                    onChange={(e) =>
                      updateShared((s) => (s.emailAddress = e.target.value))
                    }
                    style={{
                      borderColor: 'var(--glass-border)',
                      backgroundColor: 'var(--bg-canvas)',
                    }}
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <RichTextEditorField
                    label="GitHub Button Label"
                    value={doc.shared.githubLabel}
                    onChange={(v) => updateShared((s) => (s.githubLabel = v))}
                  />
                  <input
                    type="url"
                    aria-label="GitHub URL"
                    value={doc.shared.githubUrl}
                    onChange={(e) =>
                      updateShared((s) => (s.githubUrl = e.target.value))
                    }
                    style={{
                      borderColor: 'var(--glass-border)',
                      backgroundColor: 'var(--bg-canvas)',
                    }}
                    className="w-full rounded-lg border px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <RichTextEditorField
                    label="LinkedIn Button Label"
                    value={doc.shared.linkedinLabel}
                    onChange={(v) => updateShared((s) => (s.linkedinLabel = v))}
                  />
                  <input
                    type="url"
                    aria-label="LinkedIn URL"
                    value={doc.shared.linkedinUrl}
                    onChange={(e) =>
                      updateShared((s) => (s.linkedinUrl = e.target.value))
                    }
                    style={{
                      borderColor: 'var(--glass-border)',
                      backgroundColor: 'var(--bg-canvas)',
                    }}
                    className="w-full rounded-lg border px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <RichTextEditorField
                label="Footer Note"
                value={doc.shared.footerNote}
                multiline
                onChange={(v) => updateShared((s) => (s.footerNote = v))}
              />
              <RichTextEditorField
                label="Non-WebGL Fallback Notice"
                value={doc.shared.webglFallbackNotice}
                onChange={(v) =>
                  updateShared((s) => (s.webglFallbackNotice = v))
                }
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
