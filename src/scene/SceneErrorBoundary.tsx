import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { RichTextField } from '../types/portfolio';
import { EditableText } from '../components/EditableText';

interface Props {
  fallbackNotice: RichTextField;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.warn('WebGL Scene fallback activated:', error.message, info.componentStack);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return <NonWebglDeskFallback notice={this.props.fallbackNotice} />;
    }
    return this.props.children;
  }
}

export function NonWebglDeskFallback({ notice }: { notice: RichTextField }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-end overflow-hidden px-8 opacity-90">
      <div className="glass-panel max-w-md p-6 text-center">
        <svg
          viewBox="0 0 240 150"
          className="mx-auto mb-3 h-36 w-auto"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="20" y="95" width="200" height="12" fill="currentColor" opacity="0.25" />
          <rect x="52" y="34" width="92" height="58" fill="currentColor" opacity="0.18" />
          <rect x="58" y="40" width="80" height="46" fill="var(--accent-primary)" opacity="0.65" />
          <rect x="154" y="54" width="52" height="36" fill="var(--accent-secondary)" opacity="0.55" />
          <rect x="82" y="58" width="44" height="68" fill="currentColor" opacity="0.82" />
          <rect x="88" y="36" width="32" height="26" fill="currentColor" opacity="0.9" />
        </svg>
        <EditableText
          field={notice}
          as="p"
          className="text-xs opacity-80"
        />
      </div>
    </div>
  );
}
