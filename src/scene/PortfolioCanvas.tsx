import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useContentStore } from '../store/useContentStore';
import { NonWebglDeskFallback, SceneErrorBoundary } from './SceneErrorBoundary';
import { VoxelDeskDiorama } from './VoxelDeskDiorama';

function detectWebGlSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function PortfolioCanvas() {
  const fallbackNotice = useContentStore(
    (s) => s.doc.shared.webglFallbackNotice
  );
  const [webglSupported, setWebglSupported] = useState<boolean>(() =>
    detectWebGlSupport()
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!webglSupported) {
    return <NonWebglDeskFallback notice={fallbackNotice} />;
  }

  return (
    <SceneErrorBoundary fallbackNotice={fallbackNotice}>
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ fov: 36, near: 0.1, far: 40, position: [2.38, 1.62, 2.68] }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            const dom = gl.domElement;
            dom.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                setWebglSupported(false);
              },
              { once: true }
            );
          }}
        >
          <VoxelDeskDiorama reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
