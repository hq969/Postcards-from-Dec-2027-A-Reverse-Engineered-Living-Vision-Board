import { useState } from 'react';
import { Loader2, Shuffle, X } from 'lucide-react';
import { CURVEBALL_PRESETS } from '../../shared/themes';

interface TwistModalProps {
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (curveball: string) => Promise<void>;
}

export function TwistModal({ isOpen, isLoading, onClose, onSubmit }: TwistModalProps) {
  const [curveball, setCurveball] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (value: string) => {
    const trimmed = value.trim();
    if (trimmed.length < 4) {
      setError('Describe a realistic obstacle (at least 4 characters).');
      return;
    }
    setError('');
    await onSubmit(trimmed);
    setCurveball('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Throw a 2027 curveball"
    >
      <div className="w-full max-w-lg animate-paper-in rounded-3xl border border-rule bg-paper p-6 shadow-editorial sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono-meta text-[10px] uppercase tracking-[0.16em] text-accent">
              <Shuffle className="h-3.5 w-3.5" />
              Plot-Twist Stress Test
            </div>
            <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
              Throw a curveball at 2027.
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-full p-1.5 text-muted transition hover:bg-surface hover:text-ink"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Most vision boards shatter on the first bad month. Pick a realistic setback below (or type your own) and watch your quarters adapt into a resilient Plan B.
        </p>

        <div className="mt-5 grid gap-2">
          {CURVEBALL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={isLoading}
              onClick={() => handleSubmit(preset)}
              className="rounded-xl border border-rule bg-surface/65 px-3.5 py-2.5 text-left text-sm text-ink transition hover:border-accent hover:bg-paper disabled:opacity-60"
            >
              “{preset}”
            </button>
          ))}
        </div>

        <div className="mt-5">
          <label className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-muted">
            Or write your own curveball
          </label>
          <textarea
            rows={2}
            value={curveball}
            disabled={isLoading}
            onChange={(e) => setCurveball(e.target.value)}
            placeholder="e.g., Moving to a new city in August while starting a team lead role"
            className="mt-1.5 w-full rounded-xl border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
          />
          {error && <p className="mt-1 text-xs text-accent">{error}</p>}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-full border border-rule px-4 py-2 text-xs font-semibold text-muted transition hover:bg-surface hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleSubmit(curveball)}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2 text-xs font-semibold text-paper transition hover:bg-accent disabled:opacity-65"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Drafting Plan B…
              </>
            ) : (
              <>
                <Shuffle className="h-3.5 w-3.5" />
                Simulate Curveball
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
