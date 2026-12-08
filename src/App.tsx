import { Suspense, lazy, useEffect, useState } from 'react';
import { ContactFooterSection } from './components/ContactFooterSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsAndStorySection } from './components/SkillsAndStorySection';
import { PortfolioCanvas } from './scene/PortfolioCanvas';
import { useContentStore } from './store/useContentStore';

const AdminStudio = lazy(() => import('./admin/AdminStudio'));

function isAdminRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '');
  return normalized === '/desk-control';
}

export function App() {
  const hydrateFromRemote = useContentStore((s) => s.hydrateFromRemote);
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    void hydrateFromRemote();
  }, [hydrateFromRemote]);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (isAdminRoute(pathname)) {
    return (
      <Suspense
        fallback={
          <div className="atmosphere-backdrop flex min-h-screen items-center justify-center p-6" />
        }
      >
        <AdminStudio />
      </Suspense>
    );
  }

  return (
    <div className="atmosphere-backdrop relative min-h-screen">
      {/* Persistent Single Three.js 3D Pixel Diorama Canvas */}
      <PortfolioCanvas />

      {/* Glassmorphic Morphing Foreground Content */}
      <div className="relative z-10">
        <Navbar />
        <main>
          <HeroSection />
          <ProjectsSection />
          <SkillsAndStorySection />
        </main>
        <ContactFooterSection />
      </div>
    </div>
  );
}
