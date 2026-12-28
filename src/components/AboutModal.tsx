import { ShieldCheck, Sparkles, X } from 'lucide-react';
import type { ServerStatus } from '../../shared/types';

interface AboutModalProps {
  isOpen: boolean;
  serverStatus: ServerStatus;
  onClose: () => void;
}

export function AboutModal({ isOpen, serverStatus, onClose }: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="About Postcards from Dec 2027"
    >
      <div className="max-h-[88vh] w-full max-w-xl animate-paper-in overflow-y-auto rounded-3xl border border-rule bg-paper p-6 shadow-editorial sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono-meta text-[10px] uppercase tracking-[0.16em] text-accent">
              Colophon & Transparency
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
              How Postcards from Dec 2027 Works
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted transition hover:bg-surface hover:text-ink"
            aria-label="Close about dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted">
          <div className="rounded-2xl border border-rule bg-surface/75 p-4">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <Sparkles className="h-4 w-4 text-accent" />
              Active Engine Status
            </div>
            <p className="mt-1.5 font-mono-meta text-xs text-ink">
              Provider: {serverStatus.activeProvider} · Model: {serverStatus.model}
              {serverStatus.imagesEnabled ? ` · Images: ${serverStatus.imageModel}` : ''}
            </p>
            <p className="mt-1.5 text-xs">
              {serverStatus.activeProvider === 'openai'
                ? 'Live serverless OpenAI generation is active. All API keys stay strictly server-side behind IP rate limiting.'
                : serverStatus.activeProvider === 'gemini-prototype'
                  ? 'Running in local prototype mode. Switch AI_PROVIDER=openai with OPENAI_API_KEY before final contest submission.'
                  : 'Running with instant deterministic synthesis so anyone can explore and build end-to-end with zero API key setup. Add OPENAI_API_KEY on the server to enable live OpenAI generation and gpt-image-1 cover art.'}
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-ink">
              OpenAI Architecture
            </h3>
            <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-xs sm:text-sm">
              <li>
                <strong>Structured Issue Generation:</strong> Server-side OpenAI Chat Completions JSON mode validated strictly with Zod schemas (/api/generate).
              </li>
              <li>
                <strong>Style-Locked Cover Art:</strong> Optional OpenAI gpt-image-1 generation matching the user&apos;s chosen editorial palette (Editorial Linen, Kyoto Indigo, or Risograph Dusk).
              </li>
              <li>
                <strong>Plot-Twist Resilience Engine:</strong> /api/twist re-plans all 4 quarters and drafts a realistic P.S. note when life throws a curveball.
              </li>
              <li>
                <strong>Zero-DB Sharing:</strong> Shareable links compress the entire board JSON into the URL hash using lz-string—works permanently with zero database.
              </li>
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-rule bg-paper p-3.5 text-xs">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent2" />
            <p>
              <strong>Privacy & Contest Note:</strong> Your custom issues are stored locally in your browser (localStorage). Never enter sensitive personal secrets, passwords, or private documents into a public contest submission.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-ink px-5 py-2 text-xs font-semibold text-paper transition hover:bg-accent"
          >
            Back to Magazine
          </button>
        </div>
      </div>
    </div>
  );
}
