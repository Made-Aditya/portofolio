import { type PortfolioDocument, rich } from '../types/portfolio';
import { ARTWORK_PRESETS } from '../utils/artworkPresets';

export const DEFAULT_PORTFOLIO: PortfolioDocument = {
  version: 2,
  updatedAt: '2026-12-14T00:00:00.000Z',
  shared: {
    brandName: rich(
      '<span data-font="poster">P</span><span data-font="instrument"><i>O</i></span><span data-font="syne">RT</span><span data-font="pixel" data-accent="green">FO</span><span data-font="bricolage"><b>LIO</b></span>'
    ),
    brandRole: rich('Creative Designer &amp; IT Engineer'),
    navWorkLabel: rich('Works'),
    navSkillsLabel: rich('Toolkit'),
    navAboutLabel: rich('Story'),
    navContactLabel: rich('Contact'),
    creativeModeLabel: rich('Creative Design'),
    itModeLabel: rich('IT &amp; Systems'),
    switcherHint: rich('Morph Theme &amp; Desk'),
    modalCloseLabel: rich('Close Preview'),
    contactEyebrow: rich('OPEN FOR ROLES &amp; COLLABORATIONS', 'pixel'),
    contactHeading: rich(
      '<span data-font="poster">THANK</span> <span data-font="instrument" data-accent="green"><i>you!</i></span> <span data-font="bricolage">Let’s build something</span> <span data-font="syne" data-accent="blue">MEMORABLE.</span>'
    ),
    contactSubtitle: rich(
      'Whether you need bold graphic direction and motion craft or resilient IT systems and full-stack software, reach out directly.'
    ),
    emailButtonLabel: rich('<b>Send an Email</b>'),
    emailAddress: 'hello@yourdomain.com',
    githubLabel: rich('GitHub'),
    githubUrl: 'https://github.com/Made-Aditya',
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
      badge: rich('CREATIVE MODE // TYPE, COLOR &amp; MOTION', 'pixel'),
      heroTitle: rich(
        '<span data-font="poster">SHAPING</span> <span data-font="instrument" data-accent="green"><i>vibrant</i></span> <span data-font="syne">VISUAL</span> <span data-font="pixel" data-accent="blue">WORLDS</span> <span data-font="editorial">&amp;</span> <span data-font="handwritten" data-accent="pink">playful</span> <span data-font="bricolage"><b>3D craft.</b></span>'
      ),
      heroSubtitle: rich(
        'I design expressive <b>posters</b>, social visual campaigns, motion graphics, and tactile interactive identities driven by eclectic typography and bold color.'
      ),
      primaryCtaLabel: rich('<b>Explore Creative Works</b>'),
      secondaryCtaLabel: rich('Get in Touch'),
      sceneCaption: rich(
        'On the desk: Laying out vibrant type posters &amp; color swatches',
        'handwritten'
      ),
      projectsEyebrow: rich('CONTENTS // SELECTED VISUAL ARCHIVE', 'pixel'),
      projectsHeading: rich(
        '<span data-font="poster">POSTERS</span><span data-font="instrument" data-accent="green"><i>,</i></span> <span data-font="syne">SOCIAL</span> <span data-font="pixel" data-accent="pink">VISUALS</span> <span data-font="editorial">&amp;</span> <span data-font="bricolage" data-accent="blue"><b>INTERACTIVE ART</b></span>'
      ),
      projectsIntro: rich(
        'A vibrant mix of poster design, kinetic brand systems, 3D voxel worlds, and editorial experiments crafted on crisp light canvases.'
      ),
      projectsEmptyMessage: rich(
        'No creative projects published yet. Open Admin Studio to add your first piece.'
      ),
      inspectButtonLabel: rich('Inspect Artwork'),
      projects: [
        {
          id: 'creative-1',
          title: rich(
            '<span data-font="syne">Electric</span> <span data-font="instrument" data-accent="green"><i>Botanica</i></span> Poster Series'
          ),
          category: rich('Posters &amp; Graphic Direction'),
          year: rich('2026', 'mono'),
          summary: rich(
            'High-energy print posters pairing oversized mixed letterforms, vibrant emerald ink, and crisp gallery-white framing.'
          ),
          detailBody: rich(
            'Designed a full festival visual suite spanning street posters, animated stage loops, and social tiles—combining condensed grotesque headlines, editorial italics, and electric green &amp; cobalt color bursts.'
          ),
          image: {
            src: ARTWORK_PRESETS.creativeEditorial,
            alt: 'Electric Botanica vibrant poster series preview',
          },
          tags: [
            rich('Posters', 'syne'),
            rich('Mixed Type', 'pixel'),
            rich('Art Direction'),
          ],
          primaryLinkLabel: rich('Case Study'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('Process Reel'),
          secondaryLinkUrl: '#work',
        },
        {
          id: 'creative-2',
          title: rich(
            '<span data-font="pixel" data-accent="blue">VOXEL</span> <span data-font="poster">TOYBOX</span> Interactive World'
          ),
          category: rich('3D Pixel Art &amp; Motion'),
          year: rich('2026', 'mono'),
          summary: rich(
            'Playful isometric 3D pixel dioramas, kinetic UI badges, and vibrant character kits built for interactive web showcases.'
          ),
          detailBody: rich(
            'Built every prop on a strict voxel grid with crisp pixel textures and cheerful studio lighting so interactive scenes run smoothly at 60fps on desktop and mobile.'
          ),
          image: {
            src: ARTWORK_PRESETS.creativePixelWorld,
            alt: 'Voxel Toybox 3D pixel diorama preview',
          },
          tags: [
            rich('3D Pixel', 'pixel'),
            rich('Three.js', 'mono'),
            rich('Motion'),
          ],
          primaryLinkLabel: rich('Interactive Demo'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('Sprite Sheet'),
          secondaryLinkUrl: '#work',
        },
        {
          id: 'creative-3',
          title: rich(
            '<span data-font="bricolage">Chroma</span> <span data-font="handwritten" data-accent="pink">Social &amp; Brand</span> Campaign'
          ),
          category: rich('Social Media &amp; Web Design'),
          year: rich('2025', 'mono'),
          summary: rich(
            'Vibrant social media templates, playful brush strokes, and clean multi-font web layouts designed to stop the scroll.'
          ),
          detailBody: rich(
            'Created a modular visual toolkit blending expressive script accents, neon-emerald stickers, and bright white breathing space across Instagram carousels, merch drops, and landing pages.'
          ),
          image: {
            src: ARTWORK_PRESETS.creativeBrushIdentity,
            alt: 'Chroma vibrant social media and brand campaign preview',
          },
          tags: [
            rich('Social Media'),
            rich('Web Design', 'syne'),
            rich('Branding'),
          ],
          primaryLinkLabel: rich('Read Story'),
          primaryLinkUrl: '#contact',
          secondaryLinkLabel: rich('Gallery'),
          secondaryLinkUrl: '#work',
        },
      ],
      skillsEyebrow: rich('STUDIO TOOLKIT', 'pixel'),
      skillsHeading: rich(
        '<span data-font="syne">CREATIVE</span> <span data-font="instrument" data-accent="green"><i>Toolkit</i></span> <span data-font="pixel" data-accent="amber">&amp; CRAFT</span>'
      ),
      skillGroups: [
        {
          id: 'c-skill-1',
          heading: rich('Graphic, Poster &amp; Brand Craft'),
          items: [
            rich('Poster Design &amp; Experimental Typography'),
            rich('Social Media Campaigns &amp; Art Direction'),
            rich('Digital Illustration (Pen, Brush &amp; Vector)'),
            rich('Website UI Design &amp; Visual Systems'),
          ],
        },
        {
          id: 'c-skill-2',
          heading: rich('Motion, Animation &amp; 3D'),
          items: [
            rich('Motion Graphics &amp; Kinetic Type Reels'),
            rich('2D Animation &amp; Storyboarding'),
            rich('3D Pixel / Voxel Modeling &amp; Three.js'),
            rich('Figma Prototyping &amp; Interactive Web'),
          ],
        },
      ],
      aboutEyebrow: rich('BEHIND THE STUDIO', 'pixel'),
      aboutHeading: rich(
        '<span data-font="bricolage">A designer who mixes</span> <span data-font="instrument" data-accent="green"><i>bold type</i></span><span data-font="bricolage">,</span> <span data-font="handwritten" data-accent="pink">vibrant color</span> <span data-font="bricolage">&amp;</span> <span data-font="pixel" data-accent="blue">3D worlds.</span>'
      ),
      aboutParagraphOne: rich(
        'My creative work thrives on contrast: clean white space loaded with punchy multi-font headlines, saturated emerald &amp; cobalt color hits, and playful pen-and-brush personality.'
      ),
      aboutParagraphTwo: rich(
        'Because I also engineer software, every visual concept I design can jump straight off the artboard into a living, interactive web experience without losing its spark.'
      ),
      portraitImage: {
        src: ARTWORK_PRESETS.creativePortrait,
        alt: 'Vibrant pixel art studio portrait in Creative mode',
      },
      portraitCaption: rich(
        'Daylight Desk — Mixed fonts, vibrant inks &amp; live canvas studies',
        'handwritten'
      ),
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
          secondaryLinkUrl: 'https://github.com/Made-Aditya',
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
          secondaryLinkUrl: 'https://github.com/Made-Aditya',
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
