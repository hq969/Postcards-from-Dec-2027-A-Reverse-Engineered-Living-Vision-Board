import { Trash2, X } from 'lucide-react';
import { THEMES } from '../../shared/themes';
import type { VisionBoard } from '../../shared/types';

interface LibraryDrawerProps {
  isOpen: boolean;
  demoBoards: VisionBoard[];
  savedBoards: VisionBoard[];
  activeId: string | null;
  onClose: () => void;
  onSelect: (board: VisionBoard) => void;
  onDelete: (id: string) => void;
}

export function LibraryDrawer({
  isOpen,
  demoBoards,
  savedBoards,
  activeId,
  onClose,
  onSelect,
  onDelete,
}: LibraryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Issue library"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-rule bg-paper shadow-editorial">
        <div className="flex items-center justify-between border-b border-rule px-6 py-4">
          <div>
            <p className="font-mono-meta text-[10px] uppercase tracking-[0.16em] text-accent">
              Reading Shelf
            </p>
            <h2 className="font-display text-xl font-semibold text-ink">2027 Issues Library</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted transition hover:bg-surface hover:text-ink"
            aria-label="Close library"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {savedBoards.length > 0 && (
            <div className="mb-7">
              <p className="font-mono-meta mb-3 text-[10px] uppercase tracking-[0.16em] text-muted">
                Saved On This Device ({savedBoards.length})
              </p>
              <div className="space-y-2.5">
                {savedBoards.map((board) => (
                  <div
                    key={board.id}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 transition ${
                      activeId === board.id
                        ? 'border-accent bg-surface'
                        : 'border-rule bg-paper hover:bg-surface/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(board);
                        onClose();
                      }}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <img
                        src={board.coverImage}
                        alt=""
                        className="h-12 w-16 rounded-lg border border-rule object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-display text-sm font-semibold text-ink">
                          {board.title}
                        </div>
                        <div className="truncate font-mono-meta text-[10px] text-muted">
                          {board.creatorName} · {board.weeklyHours} hrs/wk
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(board.id)}
                      className="rounded-lg p-2 text-muted transition hover:bg-paper hover:text-accent"
                      aria-label={`Delete ${board.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="font-mono-meta mb-3 text-[10px] uppercase tracking-[0.16em] text-muted">
              Curated Showcase Editions (3)
            </p>
            <div className="space-y-2.5">
              {demoBoards.map((board) => (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => {
                    onSelect(board);
                    onClose();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                    activeId === board.id
                      ? 'border-accent bg-surface'
                      : 'border-rule bg-paper hover:bg-surface/60'
                  }`}
                >
                  <img
                    src={board.coverImage}
                    alt=""
                    className="h-12 w-16 rounded-lg border border-rule object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-sm font-semibold text-ink">
                      {board.title}
                    </div>
                    <div className="truncate font-mono-meta text-[10px] text-muted">
                      {board.personaTag} · {THEMES[board.aesthetic].name}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
