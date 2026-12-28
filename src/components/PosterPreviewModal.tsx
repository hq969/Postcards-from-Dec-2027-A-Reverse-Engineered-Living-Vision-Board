import { useRef, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import { THEMES } from '../../shared/themes';
import type { VisionBoard } from '../../shared/types';
import { exportElementAsPng } from '../utils/posterExport';
import { PostmarkStamp } from './PostmarkStamp';

interface PosterPreviewModalProps {
  isOpen: boolean;
  board: VisionBoard;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function PosterPreviewModal({
  isOpen,
  board,
  onClose,
  onToast,
}: PosterPreviewModalProps) {
  const posterRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  if (!isOpen) return null;

  const theme = THEMES[board.aesthetic];

  const handleDownload = async () => {
    if (!posterRef.current) return;
    setDownloading(true);
    try {
      await exportElementAsPng(posterRef.current, board.title);
      onToast('High-resolution 2027 wall poster downloaded!');
    } catch {
      onToast('Poster export hit a browser restriction—try Print / Save as PDF as a backup.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Printable 2027 poster preview"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-rule bg-paper shadow-editorial">
        <div className="flex items-center justify-between border-b border-rule px-5 py-3.5">
          <div>
            <p className="font-mono-meta text-[10px] uppercase tracking-[0.16em] text-accent">
              Keepsake Wall Print
            </p>
            <h2 className="font-display text-lg font-semibold text-ink">
              2027 Editorial Poster Preview
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition hover:bg-accent disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {downloading ? 'Rendering PNG…' : 'Download PNG'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-muted transition hover:bg-surface hover:text-ink"
              aria-label="Close poster preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-neutral-200/70 p-4 sm:p-6">
          {/* Frameable Poster DOM */}
          <div
            ref={posterRef}
            className="mx-auto w-full max-w-[540px] rounded-lg p-6 shadow-xl sm:p-8"
            style={{
              backgroundColor: theme.paperHex,
              color: theme.inkHex,
              border: `1px solid ${theme.ruleHex}`,
            }}
          >
            {/* Masthead */}
            <div
              className="flex items-center justify-between border-b pb-3"
              style={{ borderColor: theme.ruleHex }}
            >
              <span className="font-mono-meta text-[9px] uppercase tracking-[0.2em]" style={{ color: theme.mutedHex }}>
                POSTCARDS FROM DEC 2027
              </span>
              <span className="font-mono-meta text-[9px] uppercase tracking-[0.14em]" style={{ color: theme.accentHex }}>
                {board.issueNumber}
              </span>
            </div>

            {/* Cover Photo */}
            <div className="relative mt-4 overflow-hidden rounded-md border" style={{ borderColor: theme.ruleHex }}>
              <img
                src={board.coverImage}
                alt={board.coverImageAlt}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute -bottom-2 right-3">
                <PostmarkStamp label="2027" dateText="DEC 31" className="scale-[0.72] shadow-sm" />
              </div>
            </div>

            {/* Title */}
            <div className="mt-5">
              <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight">
                {board.title}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: theme.mutedHex }}>
                {board.subtitle}
              </p>
            </div>

            {/* 4 Pillars Compact Grid */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {board.pillars.map((p) => (
                <div
                  key={p.key}
                  className="rounded-md border p-2.5"
                  style={{
                    backgroundColor: theme.surfaceHex,
                    borderColor: theme.ruleHex,
                  }}
                >
                  <div
                    className="font-mono-meta text-[8.5px] uppercase tracking-[0.14em]"
                    style={{ color: theme.accentHex }}
                  >
                    {p.label} · {p.weeklyHours}h/wk
                  </div>
                  <div className="mt-1 text-[11px] font-semibold leading-snug">
                    {p.headline}
                  </div>
                </div>
              ))}
            </div>

            {/* Q1 -> Q4 Strip */}
            <div
              className="mt-5 border-t pt-4"
              style={{ borderColor: theme.ruleHex }}
            >
              <div
                className="font-mono-meta mb-2 text-[9px] uppercase tracking-[0.16em]"
                style={{ color: theme.accent2Hex }}
              >
                Reverse-Engineered Roadmap
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px]">
                {board.quarters.map((q) => (
                  <div key={q.quarter}>
                    <span className="font-mono-meta font-semibold" style={{ color: theme.accentHex }}>
                      {q.quarter}
                    </span>{' '}
                    <span className="font-semibold">{q.seasonTitle}:</span>{' '}
                    <span style={{ color: theme.mutedHex }}>{q.milestones[0]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Anti-Goals Footer */}
            <div
              className="mt-5 border-t pt-3.5"
              style={{ borderColor: theme.ruleHex }}
            >
              <div className="font-mono-meta text-[8.5px] uppercase tracking-[0.16em]" style={{ color: theme.mutedHex }}>
                What {board.creatorName.split(' ')[0]} Said NO To In 2027
              </div>
              <ul className="mt-1.5 space-y-1 text-[10px]" style={{ color: theme.inkHex }}>
                {board.antiGoals.slice(0, 3).map((a) => (
                  <li key={a.id}>— {a.statement}</li>
                ))}
              </ul>
            </div>

            {/* Colophon */}
            <div
              className="mt-5 flex items-center justify-between border-t pt-2.5 font-mono-meta text-[8px] uppercase tracking-[0.14em]"
              style={{ borderColor: theme.ruleHex, color: theme.mutedHex }}
            >
              <span>{board.creatorName}</span>
              <span>{board.weeklyHours} HRS/WK · {board.feasibilityScore}% FIT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
