import { create } from 'zustand';
import type { PortfolioMode } from '../types/portfolio';

const STORAGE_KEY = 'portfolio-mode';

function readInitialMode(): PortfolioMode {
  if (typeof window === 'undefined') return 'creative';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'creative' || saved === 'it') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted privacy modes
  }
  return 'creative';
}

function applyDocumentMode(mode: PortfolioMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.mode = mode;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota/privacy errors
    }
  }
}

export interface ModeState {
  mode: PortfolioMode;
  targetMorph: 0 | 1;
  announcement: string;
  setMode: (mode: PortfolioMode) => void;
  toggleMode: () => void;
}

const initialMode = readInitialMode();
applyDocumentMode(initialMode);

export const useModeStore = create<ModeState>((set, get) => ({
  mode: initialMode,
  targetMorph: initialMode === 'it' ? 1 : 0,
  announcement: '',
  setMode: (nextMode) => {
    applyDocumentMode(nextMode);
    set({
      mode: nextMode,
      targetMorph: nextMode === 'it' ? 1 : 0,
      announcement:
        nextMode === 'creative'
          ? 'Switched to Creative Design mode'
          : 'Switched to IT mode',
    });
  },
  toggleMode: () => {
    const next: PortfolioMode = get().mode === 'creative' ? 'it' : 'creative';
    get().setMode(next);
  },
}));
