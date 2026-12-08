import { create } from 'zustand';
import { DEFAULT_PORTFOLIO } from '../data/defaultPortfolio';
import type {
  ImageAsset,
  PortfolioDocument,
  PortfolioMode,
  ProjectItem,
  RichTextField,
  SkillGroup,
} from '../types/portfolio';
import { isValidFontKey, sanitizeRichHtml } from '../utils/richText';

const LOCAL_CMS_KEY = 'portfolio-cms-document-v1';

function cloneDoc(doc: PortfolioDocument): PortfolioDocument {
  return JSON.parse(JSON.stringify(doc)) as PortfolioDocument;
}

function sanitizeField(
  candidate: unknown,
  fallback: RichTextField
): RichTextField {
  if (!candidate || typeof candidate !== 'object') {
    return { ...fallback };
  }
  const rec = candidate as Record<string, unknown>;
  const html =
    typeof rec.html === 'string' ? sanitizeRichHtml(rec.html) : fallback.html;
  const font = isValidFontKey(rec.font) ? rec.font : fallback.font;
  return { html, font };
}

function sanitizeImage(candidate: unknown, fallback: ImageAsset): ImageAsset {
  if (!candidate || typeof candidate !== 'object') {
    return { ...fallback };
  }
  const rec = candidate as Record<string, unknown>;
  const rawSrc = typeof rec.src === 'string' ? rec.src.trim() : '';
  const safeSrc =
    rawSrc.startsWith('https://') ||
    rawSrc.startsWith('http://') ||
    rawSrc.startsWith('/') ||
    rawSrc.startsWith('data:image/')
      ? rawSrc
      : fallback.src;
  const alt = typeof rec.alt === 'string' ? rec.alt.slice(0, 240) : fallback.alt;
  return { src: safeSrc, alt };
}

function sanitizeUrl(candidate: unknown, fallback: string): string {
  if (typeof candidate !== 'string') return fallback;
  const trimmed = candidate.trim();
  if (!trimmed) return '#';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return fallback;
}

export function normalizePortfolioDocument(raw: unknown): PortfolioDocument {
  const base = cloneDoc(DEFAULT_PORTFOLIO);
  if (!raw || typeof raw !== 'object') return base;
  const root = raw as Record<string, unknown>;

  if (typeof root.updatedAt === 'string') {
    base.updatedAt = root.updatedAt;
  }

  if (root.shared && typeof root.shared === 'object') {
    const s = root.shared as Record<string, unknown>;
    base.shared = {
      brandName: sanitizeField(s.brandName, base.shared.brandName),
      brandRole: sanitizeField(s.brandRole, base.shared.brandRole),
      navWorkLabel: sanitizeField(s.navWorkLabel, base.shared.navWorkLabel),
      navSkillsLabel: sanitizeField(s.navSkillsLabel, base.shared.navSkillsLabel),
      navAboutLabel: sanitizeField(s.navAboutLabel, base.shared.navAboutLabel),
      navContactLabel: sanitizeField(s.navContactLabel, base.shared.navContactLabel),
      creativeModeLabel: sanitizeField(
        s.creativeModeLabel,
        base.shared.creativeModeLabel
      ),
      itModeLabel: sanitizeField(s.itModeLabel, base.shared.itModeLabel),
      switcherHint: sanitizeField(s.switcherHint, base.shared.switcherHint),
      modalCloseLabel: sanitizeField(
        s.modalCloseLabel,
        base.shared.modalCloseLabel
      ),
      contactEyebrow: sanitizeField(s.contactEyebrow, base.shared.contactEyebrow),
      contactHeading: sanitizeField(s.contactHeading, base.shared.contactHeading),
      contactSubtitle: sanitizeField(
        s.contactSubtitle,
        base.shared.contactSubtitle
      ),
      emailButtonLabel: sanitizeField(
        s.emailButtonLabel,
        base.shared.emailButtonLabel
      ),
      emailAddress:
        typeof s.emailAddress === 'string' && s.emailAddress.trim()
          ? s.emailAddress.trim().slice(0, 160)
          : base.shared.emailAddress,
      githubLabel: sanitizeField(s.githubLabel, base.shared.githubLabel),
      githubUrl: sanitizeUrl(s.githubUrl, base.shared.githubUrl),
      linkedinLabel: sanitizeField(s.linkedinLabel, base.shared.linkedinLabel),
      linkedinUrl: sanitizeUrl(s.linkedinUrl, base.shared.linkedinUrl),
      footerNote: sanitizeField(s.footerNote, base.shared.footerNote),
      webglFallbackNotice: sanitizeField(
        s.webglFallbackNotice,
        base.shared.webglFallbackNotice
      ),
    };
  }

  if (root.modes && typeof root.modes === 'object') {
    const modesObj = root.modes as Record<string, unknown>;
    (['creative', 'it'] as const).forEach((modeKey) => {
      const mRaw = modesObj[modeKey];
      if (!mRaw || typeof mRaw !== 'object') return;
      const m = mRaw as Record<string, unknown>;
      const def = base.modes[modeKey];
      const fallbackProject = def.projects[0];

      const projects: ProjectItem[] = Array.isArray(m.projects)
        ? m.projects.slice(0, 24).map((item, idx) => {
            const p =
              item && typeof item === 'object'
                ? (item as Record<string, unknown>)
                : {};
            const seed = def.projects[idx] ?? fallbackProject;
            const tags = Array.isArray(p.tags)
              ? p.tags
                  .slice(0, 8)
                  .map((t, tIdx) =>
                    sanitizeField(t, seed.tags[tIdx] ?? { html: 'Tag', font: 'inherit' })
                  )
              : seed.tags;
            return {
              id:
                typeof p.id === 'string' && p.id.trim()
                  ? p.id.trim()
                  : `${modeKey}-proj-${idx + 1}`,
              title: sanitizeField(p.title, seed.title),
              category: sanitizeField(p.category, seed.category),
              year: sanitizeField(p.year, seed.year),
              summary: sanitizeField(p.summary, seed.summary),
              detailBody: sanitizeField(p.detailBody, seed.detailBody),
              image: sanitizeImage(p.image, seed.image),
              tags,
              primaryLinkLabel: sanitizeField(
                p.primaryLinkLabel,
                seed.primaryLinkLabel
              ),
              primaryLinkUrl: sanitizeUrl(p.primaryLinkUrl, seed.primaryLinkUrl),
              secondaryLinkLabel: sanitizeField(
                p.secondaryLinkLabel,
                seed.secondaryLinkLabel
              ),
              secondaryLinkUrl: sanitizeUrl(
                p.secondaryLinkUrl,
                seed.secondaryLinkUrl
              ),
            };
          })
        : def.projects;

      const skillGroups: SkillGroup[] = Array.isArray(m.skillGroups)
        ? m.skillGroups.slice(0, 6).map((grp, gIdx) => {
            const g =
              grp && typeof grp === 'object'
                ? (grp as Record<string, unknown>)
                : {};
            const seedGroup = def.skillGroups[gIdx] ?? def.skillGroups[0];
            const items = Array.isArray(g.items)
              ? g.items
                  .slice(0, 12)
                  .map((it, iIdx) =>
                    sanitizeField(
                      it,
                      seedGroup.items[iIdx] ?? { html: 'Skill', font: 'inherit' }
                    )
                  )
              : seedGroup.items;
            return {
              id:
                typeof g.id === 'string' && g.id.trim()
                  ? g.id.trim()
                  : `${modeKey}-skill-${gIdx + 1}`,
              heading: sanitizeField(g.heading, seedGroup.heading),
              items,
            };
          })
        : def.skillGroups;

      base.modes[modeKey] = {
        badge: sanitizeField(m.badge, def.badge),
        heroTitle: sanitizeField(m.heroTitle, def.heroTitle),
        heroSubtitle: sanitizeField(m.heroSubtitle, def.heroSubtitle),
        primaryCtaLabel: sanitizeField(m.primaryCtaLabel, def.primaryCtaLabel),
        secondaryCtaLabel: sanitizeField(
          m.secondaryCtaLabel,
          def.secondaryCtaLabel
        ),
        sceneCaption: sanitizeField(m.sceneCaption, def.sceneCaption),
        projectsEyebrow: sanitizeField(m.projectsEyebrow, def.projectsEyebrow),
        projectsHeading: sanitizeField(m.projectsHeading, def.projectsHeading),
        projectsIntro: sanitizeField(m.projectsIntro, def.projectsIntro),
        projectsEmptyMessage: sanitizeField(
          m.projectsEmptyMessage,
          def.projectsEmptyMessage
        ),
        inspectButtonLabel: sanitizeField(
          m.inspectButtonLabel,
          def.inspectButtonLabel
        ),
        projects,
        skillsEyebrow: sanitizeField(m.skillsEyebrow, def.skillsEyebrow),
        skillsHeading: sanitizeField(m.skillsHeading, def.skillsHeading),
        skillGroups,
        aboutEyebrow: sanitizeField(m.aboutEyebrow, def.aboutEyebrow),
        aboutHeading: sanitizeField(m.aboutHeading, def.aboutHeading),
        aboutParagraphOne: sanitizeField(
          m.aboutParagraphOne,
          def.aboutParagraphOne
        ),
        aboutParagraphTwo: sanitizeField(
          m.aboutParagraphTwo,
          def.aboutParagraphTwo
        ),
        portraitImage: sanitizeImage(m.portraitImage, def.portraitImage),
        portraitCaption: sanitizeField(m.portraitCaption, def.portraitCaption),
      };
    });
  }

  return base;
}

function loadCachedLocalDoc(): PortfolioDocument {
  if (typeof window === 'undefined') return cloneDoc(DEFAULT_PORTFOLIO);
  try {
    const raw = window.localStorage.getItem(LOCAL_CMS_KEY);
    if (raw) {
      return normalizePortfolioDocument(JSON.parse(raw));
    }
  } catch {
    // Ignore parse/storage errors
  }
  return cloneDoc(DEFAULT_PORTFOLIO);
}

export function saveCachedLocalDoc(doc: PortfolioDocument): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(doc));
  } catch {
    // Ignore quota errors
  }
}

export function clearCachedLocalDoc(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_CMS_KEY);
  } catch {
    // Ignore storage errors
  }
}

export interface ContentStoreState {
  doc: PortfolioDocument;
  hydrated: boolean;
  storageSource: 'default' | 'local' | 'cloudflare-kv';
  setDoc: (next: PortfolioDocument, persistLocal?: boolean) => void;
  hydrateFromRemote: () => Promise<void>;
  resetToDefault: () => void;
  addProject: (mode: PortfolioMode) => void;
  removeProject: (mode: PortfolioMode, projectId: string) => void;
  moveProject: (
    mode: PortfolioMode,
    projectId: string,
    direction: 'up' | 'down'
  ) => void;
}

export const useContentStore = create<ContentStoreState>((set, get) => ({
  doc: loadCachedLocalDoc(),
  hydrated: false,
  storageSource: 'default',

  setDoc: (next, persistLocal = true) => {
    const normalized = normalizePortfolioDocument({
      ...next,
      updatedAt: new Date().toISOString(),
    });
    if (persistLocal) {
      saveCachedLocalDoc(normalized);
    }
    set({ doc: normalized });
  },

  hydrateFromRemote: async () => {
    try {
      const response = await fetch('/api/portfolio', {
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        const payload = (await response.json()) as {
          source?: string;
          document?: unknown;
        };
        if (payload && payload.document) {
          const normalized = normalizePortfolioDocument(payload.document);
          saveCachedLocalDoc(normalized);
          set({
            doc: normalized,
            hydrated: true,
            storageSource:
              payload.source === 'cloudflare-kv' ? 'cloudflare-kv' : 'local',
          });
          return;
        }
      }
    } catch {
      // Running in static Vite dev server without Pages Functions: keep local/default doc
    }

    const hasLocal =
      typeof window !== 'undefined' &&
      Boolean(window.localStorage.getItem(LOCAL_CMS_KEY));
    set({
      hydrated: true,
      storageSource: hasLocal ? 'local' : 'default',
    });
  },

  resetToDefault: () => {
    const fresh = cloneDoc(DEFAULT_PORTFOLIO);
    clearCachedLocalDoc();
    set({ doc: fresh, storageSource: 'default' });
  },

  addProject: (mode) => {
    const current = cloneDoc(get().doc);
    const seed = DEFAULT_PORTFOLIO.modes[mode].projects[0];
    const newId = `${mode}-${Date.now().toString(36)}`;
    const newProject: ProjectItem = {
      id: newId,
      title: { html: '<b>New Project Title</b>', font: 'inherit' },
      category: {
        html: mode === 'creative' ? 'Creative Direction' : 'Systems &amp; Code',
        font: 'inherit',
      },
      year: { html: new Date().getFullYear().toString(), font: 'mono' },
      summary: {
        html: 'Describe what you created, your craft choices, and the impact it made.',
        font: 'inherit',
      },
      detailBody: {
        html: 'Add deeper project context, process highlights, or architectural notes here.',
        font: 'inherit',
      },
      image: { ...seed.image, alt: 'New project preview' },
      tags: [
        { html: mode === 'creative' ? 'Design' : 'TypeScript', font: 'inherit' },
        { html: mode === 'creative' ? 'Illustration' : 'Cloud', font: 'inherit' },
      ],
      primaryLinkLabel: { html: 'View Project', font: 'inherit' },
      primaryLinkUrl: '#contact',
      secondaryLinkLabel: { html: 'Details', font: 'inherit' },
      secondaryLinkUrl: '#work',
    };
    current.modes[mode].projects.unshift(newProject);
    get().setDoc(current, true);
  },

  removeProject: (mode, projectId) => {
    const current = cloneDoc(get().doc);
    current.modes[mode].projects = current.modes[mode].projects.filter(
      (p) => p.id !== projectId
    );
    get().setDoc(current, true);
  },

  moveProject: (mode, projectId, direction) => {
    const current = cloneDoc(get().doc);
    const list = current.modes[mode].projects;
    const index = list.findIndex((p) => p.id === projectId);
    if (index < 0) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const [moved] = list.splice(index, 1);
    list.splice(targetIndex, 0, moved);
    get().setDoc(current, true);
  },
}));
