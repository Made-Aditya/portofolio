export type PortfolioMode = 'creative' | 'it';

export type FontKey =
  | 'inherit'
  | 'syne'
  | 'bricolage'
  | 'poster'
  | 'instrument'
  | 'editorial'
  | 'sans'
  | 'display'
  | 'mono'
  | 'pixel'
  | 'handwritten';

export type AccentKey = 'none' | 'green' | 'blue' | 'pink' | 'amber' | 'coral';

export interface FontOption {
  key: FontKey;
  label: string;
  cssVar: string;
  previewSample: string;
}

export const CURATED_FONTS: readonly FontOption[] = [
  {
    key: 'inherit',
    label: 'Theme Default (Auto-Morph)',
    cssVar: 'inherit',
    previewSample: 'Adapts with Creative / IT mode',
  },
  {
    key: 'syne',
    label: 'Syne (Avant-Garde Display)',
    cssVar: 'var(--font-syne)',
    previewSample: 'BOLD ZINE DISPLAY',
  },
  {
    key: 'poster',
    label: 'Archivo Black (Heavy Poster)',
    cssVar: 'var(--font-poster)',
    previewSample: 'POSTER IMPACT',
  },
  {
    key: 'bricolage',
    label: 'Bricolage Grotesque (Studio)',
    cssVar: 'var(--font-bricolage)',
    previewSample: 'Playful Modern Editorial',
  },
  {
    key: 'instrument',
    label: 'Instrument Serif (High-Contrast)',
    cssVar: 'var(--font-instrument)',
    previewSample: 'High-fashion italic flair',
  },
  {
    key: 'editorial',
    label: 'Fraunces (Warm Serif)',
    cssVar: 'var(--font-editorial)',
    previewSample: 'Expressive Studio Craft',
  },
  {
    key: 'sans',
    label: 'Plus Jakarta Sans (Clean UI)',
    cssVar: 'var(--font-sans)',
    previewSample: 'Clean Humanist Clarity',
  },
  {
    key: 'display',
    label: 'Space Grotesk (Tech Geometric)',
    cssVar: 'var(--font-display-geo)',
    previewSample: 'Sharp Architectural Tone',
  },
  {
    key: 'mono',
    label: 'JetBrains Mono (Code)',
    cssVar: 'var(--font-mono)',
    previewSample: 'const systems = true;',
  },
  {
    key: 'pixel',
    label: 'Pixelify Sans (3D Pixel Game)',
    cssVar: 'var(--font-pixel)',
    previewSample: 'LEVEL 01 // VOXEL STUDIO',
  },
  {
    key: 'handwritten',
    label: 'Caveat (Brush & Pen Script)',
    cssVar: 'var(--font-handwritten)',
    previewSample: 'Sketched by hand with ink',
  },
] as const;

export const ACCENT_OPTIONS: readonly { key: AccentKey; label: string }[] = [
  { key: 'none', label: 'Default Ink' },
  { key: 'green', label: 'Vibrant Green' },
  { key: 'blue', label: 'Electric Blue' },
  { key: 'pink', label: 'Hot Pink' },
  { key: 'amber', label: 'Sunny Amber' },
  { key: 'coral', label: 'Pop Coral' },
] as const;

export interface RichTextField {
  /** Strictly sanitized inline HTML allowing only <b>, <i>, <u>, <br>, and <span data-font="..." data-accent="..."> */
  html: string;
  /** Block-level font override ('inherit' uses the active mode's default typography) */
  font: FontKey;
}

export interface ImageAsset {
  src: string;
  alt: string;
}

export interface ProjectItem {
  id: string;
  title: RichTextField;
  category: RichTextField;
  year: RichTextField;
  summary: RichTextField;
  detailBody: RichTextField;
  image: ImageAsset;
  tags: RichTextField[];
  primaryLinkLabel: RichTextField;
  primaryLinkUrl: string;
  secondaryLinkLabel: RichTextField;
  secondaryLinkUrl: string;
}

export interface SkillGroup {
  id: string;
  heading: RichTextField;
  items: RichTextField[];
}

export interface ModePortfolioContent {
  badge: RichTextField;
  heroTitle: RichTextField;
  heroSubtitle: RichTextField;
  primaryCtaLabel: RichTextField;
  secondaryCtaLabel: RichTextField;
  sceneCaption: RichTextField;
  projectsEyebrow: RichTextField;
  projectsHeading: RichTextField;
  projectsIntro: RichTextField;
  projectsEmptyMessage: RichTextField;
  inspectButtonLabel: RichTextField;
  projects: ProjectItem[];
  skillsEyebrow: RichTextField;
  skillsHeading: RichTextField;
  skillGroups: SkillGroup[];
  aboutEyebrow: RichTextField;
  aboutHeading: RichTextField;
  aboutParagraphOne: RichTextField;
  aboutParagraphTwo: RichTextField;
  portraitImage: ImageAsset;
  portraitCaption: RichTextField;
}

export interface SharedPortfolioContent {
  brandName: RichTextField;
  brandRole: RichTextField;
  navWorkLabel: RichTextField;
  navSkillsLabel: RichTextField;
  navAboutLabel: RichTextField;
  navContactLabel: RichTextField;
  creativeModeLabel: RichTextField;
  itModeLabel: RichTextField;
  switcherHint: RichTextField;
  modalCloseLabel: RichTextField;
  contactEyebrow: RichTextField;
  contactHeading: RichTextField;
  contactSubtitle: RichTextField;
  emailButtonLabel: RichTextField;
  emailAddress: string;
  githubLabel: RichTextField;
  githubUrl: string;
  linkedinLabel: RichTextField;
  linkedinUrl: string;
  footerNote: RichTextField;
  webglFallbackNotice: RichTextField;
}

export interface PortfolioDocument {
  version: number;
  updatedAt: string;
  shared: SharedPortfolioContent;
  modes: {
    creative: ModePortfolioContent;
    it: ModePortfolioContent;
  };
}

export function rich(html: string, font: FontKey = 'inherit'): RichTextField {
  return { html, font };
}
