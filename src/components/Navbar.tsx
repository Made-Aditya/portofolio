import { useContentStore } from '../store/useContentStore';
import { EditableText } from './EditableText';
import { ModeSwitcher } from './ModeSwitcher';

export function Navbar() {
  const shared = useContentStore((s) => s.doc.shared);

  return (
    <header className="sticky top-0 z-30 px-4 pt-3 sm:px-6 lg:px-10">
      <nav
        aria-label="Primary"
        className="glass-panel mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6"
      >
        <a href="#top" className="group flex flex-col">
          <EditableText
            field={shared.brandName}
            as="span"
            className="heading-theme text-base font-bold tracking-tight sm:text-lg"
          />
          <EditableText
            field={shared.brandRole}
            as="span"
            className="hidden text-xs sm:block"
            style={{ color: 'var(--ink-secondary)' }}
          />
        </a>

        <div className="hidden items-center gap-6 text-sm font-medium md:flex">
          <a href="#work" className="opacity-80 transition-opacity hover:opacity-100">
            <EditableText field={shared.navWorkLabel} />
          </a>
          <a href="#skills" className="opacity-80 transition-opacity hover:opacity-100">
            <EditableText field={shared.navSkillsLabel} />
          </a>
          <a href="#about" className="opacity-80 transition-opacity hover:opacity-100">
            <EditableText field={shared.navAboutLabel} />
          </a>
          <a href="#contact" className="opacity-80 transition-opacity hover:opacity-100">
            <EditableText field={shared.navContactLabel} />
          </a>
        </div>

        <ModeSwitcher />
      </nav>
    </header>
  );
}
