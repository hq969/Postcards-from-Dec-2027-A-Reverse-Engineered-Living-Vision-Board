import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { calculateFeasibility } from '../../shared/feasibility';
import {
  BUDGET_LABELS,
  PILLAR_META,
  THEMES,
  TONE_LABELS,
} from '../../shared/themes';
import type {
  AestheticId,
  BoardInput,
  BudgetId,
  PillarKey,
  ToneId,
} from '../../shared/types';

interface BuilderViewProps {
  isGenerating: boolean;
  onCancel: () => void;
  onGenerate: (input: BoardInput) => Promise<void>;
}

const SAMPLE_PROFILE: BoardInput = {
  creatorName: 'Riya Kapoor',
  currentChapter: 'Mid-level product engineer craving creative ownership and steadier energy',
  boldDream: 'Launch a tiny design-utility web app used by 200 makers while hiking 12 weekends this year',
  biggestFear: 'Over-scoping in February and burning out before anything reaches real users',
  weeklyHours: 9,
  budget: 'mindful',
  aesthetic: 'linen',
  tone: 'warm',
  pillars: {
    work: 'Ship a clean paid micro-tool with 200 active users and 10 honest testimonials',
    health: 'Strength train 3x/week and keep weeknight screens off by 10 PM',
    joy: 'Complete 12 sunrise hikes and fill one travel watercolor tin notebook',
    people: 'Host 6 slow Sunday brunches with friends and visit grandparents twice',
  },
};

const EMPTY_INPUT: BoardInput = {
  creatorName: '',
  currentChapter: '',
  boldDream: '',
  biggestFear: '',
  weeklyHours: 10,
  budget: 'mindful',
  aesthetic: 'linen',
  tone: 'warm',
  pillars: {
    work: '',
    health: '',
    joy: '',
    people: '',
  },
};

const STEPS = [
  { num: 0, label: 'Who' },
  { num: 1, label: 'Pillars' },
  { num: 2, label: 'Constraints' },
  { num: 3, label: 'Art Direction' },
];

export function BuilderView({ isGenerating, onCancel, onGenerate }: BuilderViewProps) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<BoardInput>(EMPTY_INPUT);
  const [error, setError] = useState('');

  const feasibility = useMemo(
    () =>
      calculateFeasibility(
        form.pillars,
        form.weeklyHours,
        form.budget,
        form.biggestFear
      ),
    [form.pillars, form.weeklyHours, form.budget, form.biggestFear]
  );

  const validateStep = (idx: number): string | null => {
    if (idx === 0) {
      if (form.creatorName.trim().length < 1) return 'Add your name or a playful alias.';
      if (form.currentChapter.trim().length < 4) return 'Share a short line about where you are starting from.';
      if (form.boldDream.trim().length < 6) return 'Describe your boldest 2027 dream in one sentence.';
    }
    if (idx === 1) {
      const keys: PillarKey[] = ['work', 'health', 'joy', 'people'];
      for (const k of keys) {
        if (form.pillars[k].trim().length < 3) {
          return `Add a short intention for ${PILLAR_META[k].label}.`;
        }
      }
    }
    if (idx === 2) {
      if (form.biggestFear.trim().length < 4) {
        return 'Name the obstacle most likely to derail you so your plan protects against it.';
      }
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setStep((s) => Math.min(3, s + 1));
  };

  const handleBack = () => {
    setError('');
    if (step === 0) {
      onCancel();
    } else {
      setStep((s) => Math.max(0, s - 1));
    }
  };

  const handleFillSample = () => {
    setForm(SAMPLE_PROFILE);
    setError('');
  };

  const handleSubmit = async () => {
    for (let i = 0; i < 3; i++) {
      const err = validateStep(i);
      if (err) {
        setStep(i);
        setError(err);
        return;
      }
    }
    setError('');
    await onGenerate(form);
  };

  if (isGenerating) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 text-center">
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-accent/60 bg-surface">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
        <p className="font-mono-meta text-[11px] uppercase tracking-[0.18em] text-accent">
          Typesetting Your Future Edition
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold text-ink">
          Writing from December 31, 2027…
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          Balancing your {form.weeklyHours} hrs/week across all four pillars, reverse-engineering Q4 → Q1 milestones, and drafting honest Anti-Goals around “{form.biggestFear || 'distraction'}”.
        </p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      {/* Header & Progress Steps */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {step === 0 ? 'Back to cover' : 'Previous step'}
        </button>

        <button
          type="button"
          onClick={handleFillSample}
          className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-accent hover:text-accent"
        >
          <Wand2 className="h-3.5 w-3.5" />
          Fill Sample Profile
        </button>
      </div>

      <div className="mt-6 grid grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const active = s.num === step;
          const done = s.num < step;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num <= step) {
                  setStep(s.num);
                  setError('');
                }
              }}
              className="text-left"
            >
              <div
                className={`h-1.5 w-full rounded-full transition-colors ${
                  active ? 'bg-accent' : done ? 'bg-accent2' : 'bg-rule'
                }`}
              />
              <div className="mt-1.5 flex items-center gap-1 font-mono-meta text-[10px] uppercase tracking-[0.12em]">
                {done ? (
                  <Check className="h-3 w-3 text-accent2" />
                ) : (
                  <span className={active ? 'text-accent font-semibold' : 'text-muted'}>
                    0{s.num + 1}
                  </span>
                )}
                <span className={active ? 'text-ink font-semibold' : 'text-muted'}>
                  {s.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Form Card */}
      <div className="mt-7 animate-paper-in rounded-3xl border border-rule bg-paper p-6 shadow-editorial sm:p-8">
        {step === 0 && (
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent">
              Step 01 · The Starting Snapshot
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-semibold text-ink">
              Who is writing this postcard?
            </h1>
            <p className="mt-2 text-sm text-muted">
              Keep it honest—no corporate buzzwords. Our editor writes back from December 31, 2027 using your exact voice.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <label className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-muted">
                  Your Name or Alias
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={form.creatorName}
                  onChange={(e) => setForm({ ...form, creatorName: e.target.value })}
                  placeholder="e.g., Riya Kapoor"
                  className="mt-1.5 w-full rounded-xl border border-rule bg-surface/40 px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:bg-paper focus:outline-none"
                />
              </div>

              <div>
                <label className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-muted">
                  Where You Are Starting Today (Dec 2026)
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={form.currentChapter}
                  onChange={(e) => setForm({ ...form, currentChapter: e.target.value })}
                  placeholder="e.g., Product engineer juggling a full-time role and too many half-built side ideas"
                  className="mt-1.5 w-full rounded-xl border border-rule bg-surface/40 px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:bg-paper focus:outline-none"
                />
              </div>

              <div>
                <label className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-muted">
                  One Bold, Honest Headline Dream for 2027
                </label>
                <textarea
                  rows={3}
                  maxLength={220}
                  value={form.boldDream}
                  onChange={(e) => setForm({ ...form, boldDream: e.target.value })}
                  placeholder="e.g., Ship one paid micro-product used by 200 real people while taking 12 calm weekend hikes"
                  className="mt-1.5 w-full rounded-xl border border-rule bg-surface/40 px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:bg-paper focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent">
              Step 02 · Four Pillars of 2027
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-semibold text-ink">
              What deserves real calendar space?
            </h1>
            <p className="mt-2 text-sm text-muted">
              One clear intention per pillar. Tap a starter chip if you want momentum right away.
            </p>

            <div className="mt-6 space-y-6">
              {(['work', 'health', 'joy', 'people'] as PillarKey[]).map((key) => {
                const meta = PILLAR_META[key];
                return (
                  <div key={key} className="rounded-2xl border border-rule bg-surface/35 p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <label className="font-display text-lg font-semibold text-ink">
                        {meta.label}
                      </label>
                      <span className="font-mono-meta text-[10px] text-muted">
                        {meta.colorNote}
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={180}
                      value={form.pillars[key]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pillars: { ...form.pillars, [key]: e.target.value },
                        })
                      }
                      placeholder={meta.placeholder}
                      className="mt-2 w-full rounded-xl border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
                    />
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {meta.chips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              pillars: { ...form.pillars, [key]: chip },
                            })
                          }
                          className="rounded-full border border-rule bg-paper px-2.5 py-1 text-[11px] text-muted transition hover:border-accent hover:text-accent"
                        >
                          + {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent">
              Step 03 · Trade-Off Physics
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-semibold text-ink">
              Be honest about your real limits.
            </h1>
            <p className="mt-2 text-sm text-muted">
              This is what makes your vision board survive April. Adjust your free hours and watch the live feasibility meter respond.
            </p>

            {/* Live Feasibility Readout */}
            <div className="mt-6 rounded-2xl border border-rule bg-surface/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-meta text-[10px] uppercase tracking-[0.14em] text-muted">
                    Live Feasibility Check
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-semibold text-ink">
                      {feasibility.score}%
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono-meta text-[10px] font-semibold uppercase tracking-[0.1em] ${
                        feasibility.label === 'Grounded'
                          ? 'bg-emerald-900/10 text-emerald-800'
                          : feasibility.label === 'Ambitious'
                            ? 'bg-amber-900/10 text-amber-800'
                            : 'bg-accent/15 text-accent'
                      }`}
                    >
                      {feasibility.label}
                    </span>
                  </div>
                </div>
                <div className="text-right font-mono-meta text-xs text-muted">
                  <div>Est. need: ~{feasibility.requiredHours} hrs/wk</div>
                  <div className="font-semibold text-ink">Budgeted: {form.weeklyHours} hrs/wk</div>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-muted">{feasibility.summary}</p>

              {/* Weekly Hours Slider */}
              <div className="mt-5">
                <div className="mb-1.5 flex justify-between font-mono-meta text-[11px] text-ink">
                  <span>Realistic free hours / week</span>
                  <span className="font-semibold text-accent">{form.weeklyHours} hrs</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={25}
                  step={1}
                  value={form.weeklyHours}
                  onChange={(e) => setForm({ ...form, weeklyHours: Number(e.target.value) })}
                  className="editorial-slider w-full"
                />
                <div className="mt-1 flex justify-between font-mono-meta text-[10px] text-muted">
                  <span>3 hrs (ultra-busy)</span>
                  <span>12 hrs (balanced)</span>
                  <span>25 hrs (full sprint)</span>
                </div>
              </div>
            </div>

            {/* Budget Tier */}
            <div className="mt-6">
              <label className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-muted">
                2027 Budget Posture
              </label>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                {(['bootstrapped', 'mindful', 'invested'] as BudgetId[]).map((b) => {
                  const meta = BUDGET_LABELS[b];
                  const selected = form.budget === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setForm({ ...form, budget: b })}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-accent bg-surface shadow-sm'
                          : 'border-rule bg-paper hover:bg-surface/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-ink">
                          {meta.name}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono-meta text-[10px] text-accent">
                        {meta.tag}
                      </div>
                      <p className="mt-1 text-xs text-muted">{meta.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Biggest Fear */}
            <div className="mt-6">
              <label className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-muted">
                Biggest Obstacle Most Likely to Derail You
              </label>
              <input
                type="text"
                maxLength={180}
                value={form.biggestFear}
                onChange={(e) => setForm({ ...form, biggestFear: e.target.value })}
                placeholder="e.g., Over-scoping in February and abandoning the project when work spikes"
                className="mt-1.5 w-full rounded-xl border border-rule bg-surface/40 px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:bg-paper focus:outline-none"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent">
              Step 04 · Art Direction & Voice
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-semibold text-ink">
              Choose the look of your issue.
            </h1>
            <p className="mt-2 text-sm text-muted">
              You can still switch themes anytime inside the magazine spread or before downloading your poster.
            </p>

            {/* Aesthetic Picker */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {(['linen', 'kyoto', 'risograph'] as AestheticId[]).map((id) => {
                const t = THEMES[id];
                const selected = form.aesthetic === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setForm({ ...form, aesthetic: id })}
                    className={`overflow-hidden rounded-2xl border text-left transition ${
                      selected
                        ? 'border-accent ring-2 ring-accent/25'
                        : 'border-rule hover:border-ink/30'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-surface">
                      <img
                        src={t.coverImage}
                        alt={t.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-ink">
                          {t.name}
                        </span>
                        {selected && <Check className="h-4 w-4 text-accent" />}
                      </div>
                      <div className="mt-1.5 flex gap-1">
                        {t.swatch.map((hex) => (
                          <span
                            key={hex}
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Tone Picker */}
            <div className="mt-6">
              <label className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-muted">
                Voice of Your Future Self
              </label>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                {(['warm', 'bold', 'stoic'] as ToneId[]).map((id) => {
                  const meta = TONE_LABELS[id];
                  const selected = form.tone === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setForm({ ...form, tone: id })}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-accent bg-surface'
                          : 'border-rule bg-paper hover:bg-surface/40'
                      }`}
                    >
                      <div className="font-display text-base font-semibold text-ink">
                        {meta.name}
                      </div>
                      <p className="mt-1 text-xs text-muted">{meta.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Summary Strip */}
            <div className="mt-6 rounded-2xl border border-rule bg-surface/65 p-4 text-xs text-muted">
              <span className="font-semibold text-ink">{form.creatorName}</span> · {form.weeklyHours} hrs/wk · {BUDGET_LABELS[form.budget].name} · Feasibility <span className="font-semibold text-ink">{feasibility.score}% ({feasibility.label})</span>
            </div>
          </div>
        )}

        {error && (
          <p className="mt-5 rounded-xl border border-accent/30 bg-accent/10 px-3.5 py-2 text-xs font-medium text-accent">
            {error}
          </p>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-rule pt-5">
          <button
            type="button"
            onClick={handleBack}
            className="rounded-full border border-rule px-4 py-2 text-xs font-semibold text-muted transition hover:bg-surface hover:text-ink"
          >
            {step === 0 ? 'Cancel' : 'Back'}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent"
            >
              Continue
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-xs font-semibold text-paper shadow-sm transition hover:opacity-90"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Generate My 2027 Issue
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
