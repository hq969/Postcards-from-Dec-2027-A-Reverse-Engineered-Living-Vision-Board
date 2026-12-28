import { useEffect, useState } from 'react';
import type { BoardInput, ServerStatus, VisionBoard } from '../shared/types';
import { AboutModal } from './components/AboutModal';
import { BoardView } from './components/BoardView';
import { BuilderView } from './components/BuilderView';
import { HeaderBar } from './components/HeaderBar';
import { LandingView } from './components/LandingView';
import { LibraryDrawer } from './components/LibraryDrawer';
import { PosterPreviewModal } from './components/PosterPreviewModal';
import { TwistModal } from './components/TwistModal';
import { DEMO_BOARDS } from './data/demoBoards';
import {
  fetchServerStatus,
  requestGenerateBoard,
  requestPlotTwist,
} from './utils/apiClient';
import { readBoardFromUrlHash } from './utils/share';
import {
  deleteBoardFromLibrary,
  loadLastActiveId,
  loadSavedBoards,
  saveBoardToLibrary,
  saveLastActiveId,
} from './utils/storage';

const DEFAULT_STATUS: ServerStatus = {
  activeProvider: 'local-synthesizer',
  hasOpenAI: false,
  hasGemini: false,
  imagesEnabled: false,
  model: 'deterministic-v1',
  imageModel: 'gpt-image-1',
};

export default function App() {
  const [view, setView] = useState<'landing' | 'builder' | 'board'>('landing');
  const [savedBoards, setSavedBoards] = useState<VisionBoard[]>([]);
  const [activeBoard, setActiveBoard] = useState<VisionBoard | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatus>(DEFAULT_STATUS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTwisting, setIsTwisting] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showTwist, setShowTwist] = useState(false);
  const [showPoster, setShowPoster] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Apply active magazine theme to <html>
  useEffect(() => {
    const themeId = view === 'board' && activeBoard ? activeBoard.aesthetic : 'linen';
    document.documentElement.setAttribute('data-theme', themeId);
  }, [view, activeBoard]);

  // Initial hydration: saved library, shared URL hash, server status
  useEffect(() => {
    const loaded = loadSavedBoards();
    setSavedBoards(loaded);
    fetchServerStatus().then(setServerStatus);

    const shared = readBoardFromUrlHash();
    if (shared) {
      setActiveBoard(shared);
      setView('board');
      showToast('Opened shared 2027 edition from link.');
      return;
    }

    const lastId = loadLastActiveId();
    if (lastId) {
      const match = [...loaded, ...DEMO_BOARDS].find((b) => b.id === lastId);
      if (match) {
        setActiveBoard(match);
      }
    }
  }, []);

  // Keyboard escape closes open modals/drawers
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowLibrary(false);
        setShowAbout(false);
        setShowTwist(false);
        setShowPoster(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelectBoard = (board: VisionBoard) => {
    setActiveBoard(board);
    saveLastActiveId(board.id);
    setView('board');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateBoard = (next: VisionBoard) => {
    setActiveBoard(next);
    // Persist edits on custom boards (or fork demo edits into saved library)
    if (!next.id.startsWith('demo-')) {
      setSavedBoards(saveBoardToLibrary(next));
    }
  };

  const handleGenerate = async (input: BoardInput) => {
    setIsGenerating(true);
    try {
      const board = await requestGenerateBoard(input);
      const updated = saveBoardToLibrary(board);
      setSavedBoards(updated);
      setActiveBoard(board);
      saveLastActiveId(board.id);
      setView('board');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Your December 31, 2027 edition is ready.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to generate your issue.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApplyTwist = async (curveball: string) => {
    if (!activeBoard) return;
    setIsTwisting(true);
    try {
      const { twist } = await requestPlotTwist(activeBoard, curveball);
      const next: VisionBoard = {
        ...activeBoard,
        twists: [twist, ...(activeBoard.twists ?? [])],
      };
      handleUpdateBoard(next);
      setShowTwist(false);
      showToast('Plan B patch applied across Q1–Q4.');
    } catch {
      showToast('Could not simulate that curveball right now.');
    } finally {
      setIsTwisting(false);
    }
  };

  const handleDeleteSaved = (id: string) => {
    const next = deleteBoardFromLibrary(id);
    setSavedBoards(next);
    if (activeBoard?.id === id) {
      setActiveBoard(null);
      setView('landing');
    }
    showToast('Removed issue from device library.');
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <HeaderBar
        view={view}
        savedCount={savedBoards.length}
        serverStatus={serverStatus}
        onGoHome={() => {
          setView('landing');
          window.history.replaceState(null, '', window.location.pathname);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onStartBuilder={() => {
          setView('builder');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenLibrary={() => setShowLibrary(true)}
        onOpenAbout={() => setShowAbout(true)}
      />

      {view === 'landing' && (
        <LandingView
          demoBoards={DEMO_BOARDS}
          onSelectBoard={handleSelectBoard}
          onStartBuilder={() => {
            setView('builder');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAbout={() => setShowAbout(true)}
        />
      )}

      {view === 'builder' && (
        <BuilderView
          isGenerating={isGenerating}
          onCancel={() => setView(activeBoard ? 'board' : 'landing')}
          onGenerate={handleGenerate}
        />
      )}

      {view === 'board' && activeBoard && (
        <BoardView
          board={activeBoard}
          onBack={() => {
            setView('landing');
            window.history.replaceState(null, '', window.location.pathname);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onUpdateBoard={handleUpdateBoard}
          onOpenTwist={() => setShowTwist(true)}
          onOpenPoster={() => setShowPoster(true)}
          onToast={showToast}
        />
      )}

      {/* Drawers & Modals */}
      <LibraryDrawer
        isOpen={showLibrary}
        demoBoards={DEMO_BOARDS}
        savedBoards={savedBoards}
        activeId={activeBoard?.id ?? null}
        onClose={() => setShowLibrary(false)}
        onSelect={handleSelectBoard}
        onDelete={handleDeleteSaved}
      />

      <AboutModal
        isOpen={showAbout}
        serverStatus={serverStatus}
        onClose={() => setShowAbout(false)}
      />

      <TwistModal
        isOpen={showTwist}
        isLoading={isTwisting}
        onClose={() => setShowTwist(false)}
        onSubmit={handleApplyTwist}
      />

      {activeBoard && (
        <PosterPreviewModal
          isOpen={showPoster}
          board={activeBoard}
          onClose={() => setShowPoster(false)}
          onToast={showToast}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 animate-fade-up rounded-full border border-ink/10 bg-ink px-5 py-2.5 text-xs font-medium text-paper shadow-editorial"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
