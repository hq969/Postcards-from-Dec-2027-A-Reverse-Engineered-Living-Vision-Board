import { BookMarked, Compass, Info, Plus, Sparkles } from 'lucide-react';
import type { ServerStatus } from '../../shared/types';

interface HeaderBarProps {
  view: 'landing' | 'builder' | 'board';
  savedCount: number;
  serverStatus: ServerStatus;
  onGoHome: () => void;
  onStartBuilder: () => void;
  onOpenLibrary: () => void;
  onOpenAbout: () => void;
}

export function HeaderBar({
  view,
  savedCount,
  serverStatus,
  onGoHome,
  onStartBuilder,
  onOpenLibrary,
  onOpenAbout,
}: HeaderBarProps) {
  const statusPill =
    serverStatus.activeProvider === 'openai'
      ? { label: 'OpenAI Live', dot: 'bg-emerald-600' }
      : serverStatus.activeProvider === 'gemini-prototype'
        ? { label: 'Local Prototype', dot: 'bg-amber-500' }
        : { label: 'Instant Mode', dot: 'bg-accent2' };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-rule/90 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink/15 bg-ink text-paper shadow-sm transition-transform group-hover:-rotate-3">
            <Compass className="h-4 w-4 text-[#E69A86]" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-base font-semibold tracking-tight text-ink sm:text-lg">
              Postcards <span className="italic font-normal text-accent">from Dec 2027</span>
            </div>
            <div className="font-mono-meta hidden text-[10px] uppercase tracking-[0.16em] text-muted sm:block">
              Reverse-Engineered Vision Board
            </div>
          </div>
        </button>

        <nav className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenAbout}
            className="hidden items-center gap-1.5 rounded-full border border-rule bg-surface/70 px-3 py-1.5 font-mono-meta text-[11px] text-muted transition hover:border-ink/30 hover:text-ink md:inline-flex"
            title="Engine status & architecture details"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusPill.dot}`} />
            {statusPill.label}
          </button>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-transparent px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-surface"
          >
            <BookMarked className="h-3.5 w-3.5 text-accent2" />
            <span className="hidden sm:inline">Library</span>
            <span className="rounded-full bg-surface px-1.5 py-0.5 font-mono-meta text-[10px] text-muted">
              {3 + savedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rule text-muted transition hover:bg-surface hover:text-ink md:hidden"
            aria-label="About this project"
          >
            <Info className="h-3.5 w-3.5" />
          </button>

          {view !== 'builder' && (
            <button
              type="button"
              onClick={onStartBuilder}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-paper shadow-sm transition hover:bg-accent"
            >
              {view === 'landing' ? (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Create Yours</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Issue</span>
                </>
              )}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
