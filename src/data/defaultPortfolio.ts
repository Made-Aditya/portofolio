import { type PortfolioDocument, rich } from '../types/portfolio';
import { ARTWORK_PRESETS } from '../utils/artworkPresets';

export const DEFAULT_PORTFOLIO: PortfolioDocument = {
  version: 1,
  updatedAt: '2026-12-06T00:00:00.000Z',
  shared: {
    brandName: rich('<b>Alex</b> Studio / Lab'),
    brandRole: rich('Creative Designer &amp; IT Engineer'),
    navWorkLabel: rich('Selected Work'),
    navSkillsLabel: rich('Capabilities'),
    navAboutLabel: rich('Story'),
    navContactLabel: rich('Contact'),
    creativeModeLabel: rich('Creative Design'),
    itModeLabel: rich('IT &amp; Systems'),
    switcherHint: rich('Morph Theme &amp; Desk'),
    modalCloseLabel: rich('Close Preview'),
    contactEyebrow: rich('Open for Roles &amp; Collaborations', 'pixel'),
    contactHeading: rich('Let’s build something <i>memorable</i> and dependable.'),
    contactSubtitle: rich(
      'Whether you need art-directed visual storytelling or resilient IT systems and full-stack tooling, reach out directly.'
    ),
    emailButtonLabel: rich('<b>Send an Email</b>'),
    emailAddress: 'hello@yourdomain.com',
    githubLabel: rich('GitHub'),
    githubUrl: 'https://github.com',
    linkedinLabel: rich('LinkedIn'),
    linkedinUrl: 'https://linkedin.com',
    footerNote: rich(
      'Crafted as a single living canvas — switch modes anytime to see both sides of my desk.'
    ),
    webglFallbackNotice: rich(
      'Interactive 3D Pixel Desk running in lightweight illustrated mode on this device.'
    ),
  },
  modes: {
    creative: {
      badge: rich('STUDIO MODE // PEN, BRUSH &amp; MOTION', 'pixel'),
      heroTitle: rich(
        'Shaping <b>vibrant visual worlds</b>, tactile brand stories, and playful 3D craft.'
      ),
      heroSubtitle: rich(
        'I design expressive identities, digital illustrations, and interactive experiences that feel handcrafted—never pulled off an assembly line.'
      ),
      primaryCtaLabel: rich('<b>Explore Creative Work</b>'),
      secondaryCtaLabel: rich('Get in Touch'),
      sceneCaption: rich('On the desk: Painting keyframes &amp; studio palette', 'handwritten'),
      projectsEyebrow: rich('Curated Studio Archive', 'handwritten'),
      projectsHeading: rich('Visual Direction, Illustration &amp; Interactive Art'),
      projectsIntro: rich(
        'Selected design commissions, illustrated campaigns, and tactile web moments built with bold color and clear narrative.'
      ),
      projectsEmptyMessage: rich(
        'No creative projects published yet. Open Admin Studio to add your first piece.'
      ),
      inspectButtonLabel: rich('View Artwork &amp; Notes'),
      projects: [
        {
          id: 'creative-1',
          title: rich('Sunlit Risograph Festival Identity'),
          category: rich('Brand Identity &amp; Illustration'),
          year: rich('2026', 'mono'),
          summary: rich(
            'Hand-inked poster series, vibrant pigment system, and animated stage bumpers for an independent arts week.'
          ),
          detailBody: rich(
            'Built from physical brush studies scanned into layered digital plates. Paired warm parchment stock with vermilion, cobalt, and marigold inks across wayfinding, merch, and motion reels.'
          ),
          image: {
            src: ARTWORK_PRESETS.creativeEditorial,
            alt: 'Sunlit Risograph Festival Identity artwork preview',
          },
          tags: [rich('Art Direction'), rich('Brush &amp; Ink'), rich('Motion Kit')],
          primaryLinkLabel: rich('Case Study'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('Process Reel'),
          secondaryLinkUrl: '#work',
        },
        {
          id: 'creative-2',
          title: rich('Voxel Toybox Interactive Showcase'),
          category: rich('3D Pixel Art &amp; WebGL'),
          year: rich('2026', 'mono'),
          summary: rich(
            'Playful isometric 3D pixel dioramas and custom tactile UI icons crafted for an indie game collective.'
          ),
          detailBody: rich(
            'Designed every prop on a strict pixel grid with hand-painted stepped lighting palettes so scenes run smoothly on mobile browsers while feeling like a collectible diorama.'
          ),
          image: {
            src: ARTWORK_PRESETS.creativePixelWorld,
            alt: 'Voxel Toybox 3D pixel diorama preview',
          },
          tags: [rich('3D Pixel Art'), rich('Three.js'), rich('UI Craft')],
          primaryLinkLabel: rich('Interactive Demo'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('Sprite Sheet'),
          secondaryLinkUrl: '#work',
        },
        {
          id: 'creative-3',
          title: rich('Atelier Botanica Packaging &amp; Editorial'),
          category: rich('Editorial &amp; Packaging'),
          year: rich('2025', 'mono'),
          summary: rich(
            'Expressive calligraphic strokes, custom serif typography, and tactile unboxing sleeves for a small-batch studio.'
          ),
          detailBody: rich(
            'Combined loose pen gestures with disciplined typographic grids so every label reads effortlessly from across the shelf while rewarding close inspection.'
          ),
          image: {
            src: ARTWORK_PRESETS.creativeBrushIdentity,
            alt: 'Atelier Botanica brush stroke identity preview',
          },
          tags: [rich('Typography'), rich('Packaging'), rich('Illustration')],
          primaryLinkLabel: rich('Read Story'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('Gallery'),
          secondaryLinkUrl: '#work',
        },
      ],
      skillsEyebrow: rich('Studio Toolkit', 'handwritten'),
      skillsHeading: rich('Tools &amp; Creative Disciplines'),
      skillGroups: [
        {
          id: 'c-skill-1',
          heading: rich('Visual &amp; Brand Craft'),
          items: [
            rich('Art Direction &amp; Visual Identity'),
            rich('Digital Illustration (Pen &amp; Brush)'),
            rich('Editorial Layout &amp; Typography'),
            rich('Color Systems &amp; Storyboarding'),
          ],
        },
        {
          id: 'c-skill-2',
          heading: rich('Interactive &amp; Motion'),
          items: [
            rich('3D Pixel / Voxel Modeling'),
            rich('Figma Prototyping &amp; Design Systems'),
            rich('Three.js Creative Web Experiences'),
            rich('2D/3D Motion Graphics'),
          ],
        },
      ],
      aboutEyebrow: rich('Behind the Sketchbook', 'handwritten'),
      aboutHeading: rich('A designer who sketches with <i>warmth</i> and ships interactive craft.'),
      aboutParagraphOne: rich(
        'My creative practice starts with pen, brush, and thumbnail compositions—finding the silhouette and color chord that give a project unmistakable personality.'
      ),
      aboutParagraphTwo: rich(
        'Because I also work across engineering, I carry concepts all the way into living, interactive web surfaces without losing a single detail in translation.'
      ),
      portraitImage: {
        src: ARTWORK_PRESETS.creativePortrait,
        alt: 'Pixel art studio portrait in Creative mode',
      },
      portraitCaption: rich('Daylight Desk — Pen tablet, warm coffee &amp; color studies', 'handwritten'),
    },
    it: {
      badge: rich('IT &amp; ENGINEERING // SYSTEMS, CLOUD &amp; CODE', 'mono'),
      heroTitle: rich(
        'Engineering <b>resilient IT systems</b>, clean cloud workflows, and fast web software.'
      ),
      heroSubtitle: rich(
        'I build, automate, and troubleshoot modern web applications, cloud infrastructure, and developer tooling with calm precision.'
      ),
      primaryCtaLabel: rich('<b>Inspect Technical Builds</b>'),
      secondaryCtaLabel: rich('Connect With Me'),
      sceneCaption: rich('On the desk: IDE buffer, live terminal &amp; system telemetry', 'mono'),
      projectsEyebrow: rich('Production Architecture &amp; Code', 'mono'),
      projectsHeading: rich('Systems Engineering, Full-Stack &amp; Cloud Automation'),
      projectsIntro: rich(
        'Practical builds focused on uptime, security, clean TypeScript architecture, and measurable operational impact.'
      ),
      projectsEmptyMessage: rich(
        'No IT projects published yet. Open Admin Studio to add your first build.'
      ),
      inspectButtonLabel: rich('Inspect Architecture'),
      projects: [
        {
          id: 'it-1',
          title: rich('Edge-Native Service Mesh &amp; Deployment Pipeline'),
          category: rich('Cloud Infrastructure &amp; DevOps'),
          year: rich('2026', 'mono'),
          summary: rich(
            'Zero-downtime CI/CD workflow, edge routing, and automated rollback checks built on serverless Workers and KV.'
          ),
          detailBody: rich(
            'Standardized preview environments, secret rotation, and health probes across distributed edge nodes—cutting deployment lead times from 25 minutes to under 90 seconds.'
          ),
          image: {
            src: ARTWORK_PRESETS.itCloudMesh,
            alt: 'Edge-Native Service Mesh topology diagram',
          },
          tags: [rich('Cloudflare', 'mono'), rich('TypeScript', 'mono'), rich('CI/CD', 'mono')],
          primaryLinkLabel: rich('Architecture Notes'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('Source Repo'),
          secondaryLinkUrl: 'https://github.com',
        },
        {
          id: 'it-2',
          title: rich('PulseGrid Real-Time Incident &amp; Network Monitor'),
          category: rich('IT Operations &amp; Full-Stack'),
          year: rich('2026', 'mono'),
          summary: rich(
            'Unified telemetry dashboard tracking endpoint latency, SSL expiry, and automated alert routing with sub-second updates.'
          ),
          detailBody: rich(
            'Engineered lightweight collectors, structured JSON log indexing, and role-based triage views so on-call teams spot root causes immediately without alert fatigue.'
          ),
          image: {
            src: ARTWORK_PRESETS.itObservability,
            alt: 'PulseGrid real-time observability telemetry screen',
          },
          tags: [rich('React + TS', 'mono'), rich('Networking', 'mono'), rich('Observability', 'mono')],
          primaryLinkLabel: rich('Live Overview'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('GitHub'),
          secondaryLinkUrl: 'https://github.com',
        },
        {
          id: 'it-3',
          title: rich('VaultGate Zero-Trust Access &amp; Asset Portal'),
          category: rich('Security &amp; Internal Tooling'),
          year: rich('2025', 'mono'),
          summary: rich(
            'Hardened internal admin gateway using Web Crypto HMAC sessions, strict RBAC policies, and audit trails.'
          ),
          detailBody: rich(
            'Replaced shared team spreadsheets and ad-hoc scripts with a single audited self-service portal backed by constant-time token verification and automated provisioning.'
          ),
          image: {
            src: ARTWORK_PRESETS.itZeroTrust,
            alt: 'VaultGate Zero-Trust security shield architecture',
          },
          tags: [rich('Security', 'mono'), rich('Web Crypto', 'mono'), rich('Automation', 'mono')],
          primaryLinkLabel: rich('System Spec'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('Documentation'),
          secondaryLinkUrl: '#work',
        },
      ],
      skillsEyebrow: rich('Technical Stack', 'mono'),
      skillsHeading: rich('Engineering, Infrastructure &amp; IT Capabilities'),
      skillGroups: [
        {
          id: 'it-skill-1',
          heading: rich('Software &amp; Web Engineering'),
          items: [
            rich('TypeScript, React &amp; Node.js'),
            rich('REST APIs, Serverless Workers &amp; SQL/KV'),
            rich('Git Workflows, Automated Testing &amp; CI/CD'),
            rich('Performance Profiling &amp; Web Security'),
          ],
        },
        {
          id: 'it-skill-2',
          heading: rich('IT Systems &amp; Cloud Operations'),
          items: [
            rich('Linux / Windows Administration &amp; Scripting'),
            rich('DNS, TLS, Reverse Proxies &amp; Networking'),
            rich('Cloudflare Edge, Containers &amp; Monitoring'),
            rich('Troubleshooting, Documentation &amp; User Support'),
          ],
        },
      ],
      aboutEyebrow: rich('System Profile', 'mono'),
      aboutHeading: rich('An engineer who values <b>clean architecture</b>, calm ops, and human UX.'),
      aboutParagraphOne: rich(
        'In IT and software roles, I focus on reliability first: clear diagnostics, reproducible setups, secure defaults, and tools that save teammates hours every week.'
      ),
      aboutParagraphTwo: rich(
        'My visual design background is an unfair advantage in engineering—helping me turn complex infrastructure and internal workflows into interfaces anyone can understand at a glance.'
      ),
      portraitImage: {
        src: ARTWORK_PRESETS.itPortrait,
        alt: 'Pixel art night-owl engineer portrait in IT mode',
      },
      portraitCaption: rich('Night Shift Desk — Dual screens, clean logs &amp; zero alerts', 'mono'),
    },
  },
};
