import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Ban,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Download,
  Heart,
  Image as ImageIcon,
  Mail,
  Plus,
  Printer,
  RotateCcw,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  Users,
  Briefcase,
} from 'lucide-react';
import { calculateFeasibility } from '../../shared/feasibility';
import { THEMES } from '../../shared/themes';
import type { AestheticId, PillarKey, VisionBoard } from '../../shared/types';
import { downloadBoardIcs } from '../utils/icsExport';
import { buildShareUrl } from '../utils/share';
import { PostmarkStamp } from './PostmarkStamp';

interface BoardViewProps {
  board: VisionBoard;
  onBack: () => void;
  onUpdateBoard: (next: VisionBoard) => void;
  onOpenTwist: () => void;
  onOpenPoster: () => void;
  onToast: (msg: string) => void;
}

const PILLAR_ICONS: Record<PillarKey, typeof Briefcase> = {
  work: Briefcase,
  health: Heart,
  joy: Compass,
  people: Users,
};

function formatWeeklyHours(h: number): string {
  return h === 1 ? '1 hr/week' : `${h} hrs/week`;
}

function formatCadenceLine(metric: string, currentHours: number): string {
  const shortUnit = currentHours === 1 ? '1 hr/wk' : `${currentHours} hrs/wk`;
  if (metric.includes('·')) {
    return `~${shortUnit} · ${metric.split('·').slice(1).join('·').trim()}`;
  }
  return `~${shortUnit} · ${metric}`;
}

export function BoardView({
  board,
  onBack,
  onUpdateBoard,
  onOpenTwist,
  onOpenPoster,
  onToast,
}: BoardViewProps) {
  const [postcardSide, setPostcardSide] = useState<'back' | 'front'>('back');
  const [reverseOrder, setReverseOrder] = useState(true);
  const [expandedQuarter, setExpandedQuarter] = useState<string>('Q1');
  const [newAntiGoal, setNewAntiGoal] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);

  const liveFeasibility = useMemo(() => {
    const map: Record<PillarKey, string> = {
      work: board.pillars.find((p) => p.key === 'work')?.headline ?? '',
      health: board.pillars.find((p) => p.key === 'health')?.headline ?? '',
      joy: board.pillars.find((p) => p.key === 'joy')?.headline ?? '',
      people: board.pillars.find((p) => p.key === 'people')?.headline ?? '',
    };
    return calculateFeasibility(map, board.weeklyHours, board.budget, board.biggestFear);
  }, [board.pillars, board.weeklyHours, board.budget, board.biggestFear]);

  const completedCount = board.pillars.filter((p) => p.completed).length;
  const activeTwist = board.twists && board.twists.length > 0 ? board.twists[0] : null;
  const orderedQuarters = reverseOrder ? [...board.quarters].reverse() : board.quarters;

  const handleTogglePillar = (key: PillarKey) => {
    const updated: VisionBoard = {
      ...board,
      pillars: board.pillars.map((p) =>
        p.key === key ? { ...p, completed: !p.completed } : p
      ),
    };
    onUpdateBoard(updated);
  };

  const handleThemeSwitch = (id: AestheticId) => {
    const isUsingDefaultCover =
      board.coverImage.startsWith('/images/cover-') && !board.coverImage.startsWith('data:');
    onUpdateBoard({
      ...board,
      aesthetic: id,
      coverImage: isUsingDefaultCover ? THEMES[id].coverImage : board.coverImage,
    });
  };

  const handleHoursAdjust = (hours: number) => {
    const map: Record<PillarKey, string> = {
      work: board.pillars.find((p) => p.key === 'work')?.headline ?? '',
      health: board.pillars.find((p) => p.key === 'health')?.headline ?? '',
      joy: board.pillars.find((p) => p.key === 'joy')?.headline ?? '',
      people: board.pillars.find((p) => p.key === 'people')?.headline ?? '',
    };
    const nextFeas = calculateFeasibility(map, hours, board.budget, board.biggestFear);
    onUpdateBoard({
      ...board,
      weeklyHours: hours,
      feasibilityScore: nextFeas.score,
      feasibilitySummary: nextFeas.summary,
      pillars: board.pillars.map((p) => ({
        ...p,
        weeklyHours: nextFeas.allocations[p.key],
      })),
    });
  };

  const handleAddAntiGoal = () => {
    const trimmed = newAntiGoal.trim();
    if (trimmed.length < 3) return;
    onUpdateBoard({
      ...board,
      antiGoals: [
        ...board.antiGoals,
        {
          id: `anti-custom-${Date.now().toString(36)}`,
          statement: trimmed,
          whyItMatters: 'Added to protect focus and weekly margin.',
        },
      ],
    });
    setNewAntiGoal('');
    onToast('Boundary added to your 2027 Anti-Goals.');
  };

  const handleRemoveAntiGoal = (id: string) => {
    onUpdateBoard({
      ...board,
      antiGoals: board.antiGoals.filter((a) => a.id !== id),
    });
  };

  const handleRevertTwists = () => {
    onUpdateBoard({
      ...board,
      twists: [],
    });
    onToast('Restored your original 2027 plan.');
  };

  const handleShare = async () => {
    const url = buildShareUrl(board);
    try {
      await navigator.clipboard.writeText(url);
      onToast('Shareable board link copied to clipboard!');
    } catch {
      window.prompt('Copy this shareable 2027 board link:', url);
    }
    setShowExportMenu(false);
  };

  const handleCalendar = () => {
    downloadBoardIcs(board);
    onToast('Downloaded 2027 milestone calendar (.ics).');
    setShowExportMenu(false);
  };

  const handlePrint = () => {
    setShowExportMenu(false);
    window.print();
  };

  const theme = THEMES[board.aesthetic];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-8">
      {/* Compact Sticky Magazine Action Bar */}
      <div className="no-print relative z-20 mb-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rule bg-surface/85 px-3.5 py-2.5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:bg-paper hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Issues
          </button>

          <span className="hidden h-4 w-px bg-rule sm:inline-block" />

          {/* Live Art-Direction Switcher */}
          <div className="flex items-center gap-1.5" aria-label="Switch magazine aesthetic">
            <span className="font-mono-meta hidden text-[10px] uppercase tracking-[0.12em] text-muted md:inline">
              Theme:
            </span>
            {(['linen', 'kyoto', 'risograph'] as AestheticId[]).map((id) => {
              const t = THEMES[id];
              const active = board.aesthetic === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleThemeSwitch(id)}
                  title={`Switch to ${t.name}`}
                  className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                    active ? 'scale-110 border-ink ring-2 ring-accent/35' : 'border-rule opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: t.accentHex }}
                >
                  {active && <Check className="h-3 w-3 text-white" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenTwist}
            className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-paper px-3.5 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent hover:text-paper"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Throw a Curveball
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-paper transition hover:bg-accent2"
            >
              <Download className="h-3.5 w-3.5" />
              Export & Share
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {showExportMenu && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowExportMenu(false)}
                  aria-hidden="true"
                />
                <div
                  className="absolute right-0 top-10 z-40 w-56 animate-paper-in rounded-2xl border border-rule bg-paper p-1.5 shadow-editorial"
                  style={{ backgroundColor: theme.paperHex }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportMenu(false);
                      onOpenPoster();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink transition hover:bg-surface"
                  >
                    <ImageIcon className="h-4 w-4 text-accent" />
                    Download Wall Poster (PNG)
                  </button>
                  <button
                    type="button"
                    onClick={handleCalendar}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink transition hover:bg-surface"
                  >
                    <Calendar className="h-4 w-4 text-accent2" />
                    Export Milestones (.ics)
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink transition hover:bg-surface"
                  >
                    <Share2 className="h-4 w-4 text-ink" />
                    Copy Shareable Link
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink transition hover:bg-surface"
                  >
                    <Printer className="h-4 w-4 text-muted" />
                    Print / Save as PDF
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Active Plot-Twist Banner */}
      {activeTwist && (
        <div className="print-break-avoid mb-7 flex flex-col justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/[0.08] p-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-1.5 font-mono-meta text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              <Shuffle className="h-3.5 w-3.5" />
              Plot Twist Active ({board.twists.length} applied) · “{activeTwist.curveball}”
            </div>
            <p className="mt-1 font-display text-base font-semibold text-ink">
              {activeTwist.resilienceHeadline}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRevertTwists}
            className="no-print inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/35 bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-ink hover:text-paper"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Revert Original
          </button>
        </div>
      )}

      {/* 1. HERO MAGAZINE COVER SPREAD */}
      <section className="print-break-avoid grid gap-7 overflow-hidden rounded-3xl border border-rule bg-paper p-5 shadow-editorial sm:p-8 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 font-mono-meta text-[10px] uppercase tracking-[0.16em] text-muted">
            <span className="font-semibold text-accent">{board.issueNumber}</span>
            <span>·</span>
            <span>{board.locationStamp}</span>
          </div>

          <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl">
            {board.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            {board.subtitle}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2.5 border-y border-rule py-4">
            <div>
              <div className="font-mono-meta text-[10px] uppercase tracking-[0.12em] text-muted">
                Editor
              </div>
              <div className="mt-0.5 truncate text-sm font-semibold text-ink">
                {board.creatorName}
              </div>
            </div>
            <div>
              <div className="font-mono-meta text-[10px] uppercase tracking-[0.12em] text-muted">
                Weekly Time
              </div>
              <div className="mt-0.5 font-mono-meta text-sm font-semibold text-accent">
                {board.weeklyHours} hrs/wk
              </div>
            </div>
            <div>
              <div className="font-mono-meta text-[10px] uppercase tracking-[0.12em] text-muted">
                Feasibility
              </div>
              <div className="mt-0.5 font-mono-meta text-sm font-semibold text-accent2">
                {liveFeasibility.score}% · {liveFeasibility.label}
              </div>
            </div>
          </div>

          {/* Live Trade-Off Rebalancer right on the Cover */}
          <div className="no-print mt-5 rounded-2xl border border-rule bg-surface/60 p-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">Live Capacity Rebalancer</span>
              <span className="font-mono-meta text-[11px] text-accent">
                {board.weeklyHours} hrs/wk budgeted
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={25}
              step={1}
              value={board.weeklyHours}
              onChange={(e) => handleHoursAdjust(Number(e.target.value))}
              className="editorial-slider mt-2.5 w-full"
              aria-label="Adjust realistic weekly hours"
            />
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {liveFeasibility.summary}
            </p>
          </div>

          {board.engineNote && (
            <div className="mt-4 inline-flex items-center gap-1.5 font-mono-meta text-[10px] text-muted">
              <Sparkles className="h-3 w-3 shrink-0 text-accent" />
              <span>{board.engineNote}</span>
            </div>
          )}
        </div>

        <div className="relative lg:col-span-6">
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-rule bg-surface shadow-card">
              <img
                src={board.coverImage}
                alt={board.coverImageAlt}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <PostmarkStamp
              label="POSTMARK"
              dateText="DEC 31 · 2027"
              className="absolute -right-2 -top-5 bg-paper shadow-sm sm:right-3"
            />
          </div>
          <div className="mt-3 flex items-center justify-between px-1 font-mono-meta text-[10px] uppercase tracking-[0.12em] text-muted">
            <span>Palette: {theme.name}</span>
            <span>{completedCount} / 4 Pillars Anchored</span>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE POSTCARD FROM DECEMBER 31, 2027 */}
      <section className="print-break-avoid mt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent">
              Dispatched From The Future
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-ink sm:text-3xl">
              Your Postcard From December 31, 2027
            </h2>
          </div>

          <div className="no-print inline-flex rounded-full border border-rule bg-surface p-1">
            <button
              type="button"
              onClick={() => setPostcardSide('back')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                postcardSide === 'back' ? 'bg-paper text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Letter Side
            </button>
            <button
              type="button"
              onClick={() => setPostcardSide('front')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                postcardSide === 'front' ? 'bg-paper text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Artwork Front
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-rule bg-paper shadow-editorial">
          {postcardSide === 'back' ? (
            <div className="grid md:grid-cols-12">
              <div className="p-6 sm:p-9 md:col-span-8 md:border-r md:border-rule">
                <p className="font-display text-2xl italic text-ink sm:text-[26px]">
                  {board.postcardGreeting}
                </p>
                <div className="postcard-lines mt-5 space-y-5 text-[15px] text-ink/90">
                  {board.postcardBody.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
                {activeTwist && (
                  <div className="mt-6 rounded-xl border border-dashed border-accent/55 bg-accent/[0.06] p-4 text-sm italic text-ink">
                    {activeTwist.postcardPS}
                  </div>
                )}
                <p className="font-display mt-6 text-lg italic text-accent">
                  — {board.postcardSignoff}
                </p>
              </div>

              <div className="flex flex-col justify-between bg-surface/55 p-6 sm:p-8 md:col-span-4">
                <div className="flex items-start justify-between gap-2">
                  <PostmarkStamp label="AIR MAIL" dateText="DEC 31 · 27" className="scale-90" />
                  <div className="flex h-16 w-14 flex-col items-center justify-center border-2 border-dashed border-accent2/60 bg-paper p-1 text-center font-mono-meta text-[8px] uppercase text-accent2">
                    <span className="font-semibold">2027</span>
                    <span className="my-0.5 h-px w-8 bg-accent2/40" />
                    <span>KEPT</span>
                  </div>
                </div>

                <div className="mt-8 space-y-3 border-t border-rule pt-5 font-mono-meta text-[11px] text-muted">
                  <div>
                    <span className="block text-[9px] uppercase tracking-[0.14em] text-accent">
                      To
                    </span>
                    <span className="text-ink font-semibold">{board.creatorName}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-[0.14em] text-accent">
                      Starting Point
                    </span>
                    <span>{board.currentChapter}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-[0.14em] text-accent">
                      Fear Overcome
                    </span>
                    <span>{board.biggestFear}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative p-4 sm:p-6">
              <img
                src={board.coverImage}
                alt={board.coverImageAlt}
                className="aspect-[16/9] w-full rounded-2xl border border-rule object-cover"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1">
                <p className="font-display text-lg italic text-ink">
                  “{board.boldDream}”
                </p>
                <span className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-muted">
                  {board.locationStamp}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. FOUR VISION PLATES */}
      <section className="mt-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent2">
              Tangible Proof Of Work
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-ink sm:text-3xl">
              The Four Pillars & First-Week Moves
            </h2>
          </div>
          <div className="font-mono-meta text-xs text-muted">
            {completedCount} of 4 first-week anchors checked off
          </div>
        </div>

        {/* Hour Allocation Strip */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-rule bg-surface/65 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink">Weekly Energy Allocation</span>
            <span className="font-mono-meta text-[11px] text-muted">
              Total budget: {board.weeklyHours} hrs/week
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-paper">
            {board.pillars.map((p, idx) => {
              const total = board.pillars.reduce((acc, item) => acc + item.weeklyHours, 0) || 1;
              const pct = Math.max(8, (p.weeklyHours / total) * 100);
              const colors = [theme.accentHex, theme.accent2Hex, '#C28F3A', '#4B5E78'];
              return (
                <div
                  key={p.key}
                  style={{ width: `${pct}%`, backgroundColor: colors[idx % colors.length] }}
                  title={`${p.label}: ${p.weeklyHours} hrs/wk`}
                  className="h-full transition-all duration-300"
                />
              );
            })}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 font-mono-meta text-[10px] text-muted">
            {board.pillars.map((p, idx) => {
              const colors = [theme.accentHex, theme.accent2Hex, '#C28F3A', '#4B5E78'];
              return (
                <span key={p.key} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: colors[idx % colors.length] }}
                  />
                  {p.label}: <strong className="text-ink">{p.weeklyHours}h</strong>
                </span>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {board.pillars.map((p) => {
            const Icon = PILLAR_ICONS[p.key];
            return (
              <article
                key={p.key}
                className={`print-break-avoid flex flex-col rounded-2xl border p-5 shadow-card transition sm:p-6 ${
                  p.completed ? 'border-accent2/50 bg-accent2/[0.04]' : 'border-rule bg-paper'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-accent">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="font-mono-meta text-[10px] uppercase tracking-[0.14em] text-muted">
                        {p.label}
                      </div>
                      <div className="font-mono-meta text-[11px] font-semibold text-accent2">
                        {formatWeeklyHours(p.weeklyHours)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePillar(p.key)}
                    className={`no-print inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                      p.completed
                        ? 'border-accent2 bg-accent2 text-paper'
                        : 'border-rule bg-paper text-muted hover:border-ink/40 hover:text-ink'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    {p.completed ? 'Anchored' : 'Mark Week 1'}
                  </button>
                </div>

                <h3 className="font-display mt-4 text-xl font-semibold text-ink">
                  {p.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.proofOfWork}</p>

                <div className="mt-4 rounded-xl border border-rule bg-surface/60 p-3.5 text-xs">
                  <span className="font-mono-meta block text-[9.5px] uppercase tracking-[0.14em] text-accent">
                    Week 1 Micro-Action
                  </span>
                  <p className="mt-1 font-medium text-ink">{p.firstWeekAction}</p>
                </div>

                <div className="mt-3 font-mono-meta text-[11px] text-muted">
                  Cadence: {formatCadenceLine(p.metric, p.weeklyHours)}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. REVERSE-ENGINEERED TIMELINE */}
      <section className="mt-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent">
              Working Backward From December
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-ink sm:text-3xl">
              {reverseOrder ? 'Q4 → Q1 Reverse Roadmap' : 'Q1 → Q4 Execution Order'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setReverseOrder((r) => !r)}
            className="no-print inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-accent" />
            {reverseOrder ? 'Switch to Q1 → Q4' : 'Switch to Q4 → Q1'}
          </button>
        </div>

        <div className="space-y-3.5">
          {orderedQuarters.map((q) => {
            const isOpen = expandedQuarter === q.quarter;
            const adjustment = activeTwist?.adjustments.find((a) => a.quarter === q.quarter);
            return (
              <div
                key={q.quarter}
                className="print-break-avoid overflow-hidden rounded-2xl border border-rule bg-paper shadow-card"
              >
                <button
                  type="button"
                  onClick={() => setExpandedQuarter(isOpen ? '' : q.quarter)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-surface/40 sm:px-6"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ink font-mono-meta text-xs font-semibold text-paper">
                      {q.quarter}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-ink sm:text-xl">
                          {q.seasonTitle}
                        </h3>
                        {adjustment && (
                          <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono-meta text-[9px] font-semibold uppercase tracking-[0.1em] text-accent">
                            Plan B Adjusted
                          </span>
                        )}
                      </div>
                      <p className="font-mono-meta text-[11px] text-muted">{q.dateRange}</p>
                    </div>
                  </div>

                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-muted" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-rule px-5 pb-5 pt-4 sm:px-6">
                    <p className="text-sm font-medium text-ink">{q.theme}</p>

                    <ul className="mt-3.5 space-y-2">
                      {q.milestones.map((m, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-muted">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>

                    {adjustment && (
                      <div className="mt-4 grid gap-2 rounded-xl border border-dashed border-accent/50 bg-accent/[0.06] p-3.5 text-xs sm:grid-cols-2">
                        <div>
                          <span className="font-mono-meta text-[9.5px] uppercase tracking-[0.12em] text-muted">
                            Original Focus
                          </span>
                          <p className="mt-1 text-muted line-through">{adjustment.before}</p>
                        </div>
                        <div>
                          <span className="font-mono-meta text-[9.5px] font-semibold uppercase tracking-[0.12em] text-accent">
                            Resilient Plan B
                          </span>
                          <p className="mt-1 font-medium text-ink">{adjustment.after}</p>
                        </div>
                      </div>
                    )}

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-surface/65 p-3 text-xs">
                        <span className="font-mono-meta block text-[9.5px] uppercase tracking-[0.12em] text-accent">
                          Risk Watch
                        </span>
                        <p className="mt-1 text-muted">{q.riskWatch}</p>
                      </div>
                      <div className="rounded-xl bg-surface/65 p-3 text-xs">
                        <span className="font-mono-meta block text-[9.5px] uppercase tracking-[0.12em] text-accent2">
                          Weekly Mantra
                        </span>
                        <p className="mt-1 font-medium text-ink">{q.weeklyFocus}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. TUESDAY SNAPSHOT + ANTI-GOALS LEDGER */}
      <section className="mt-14 grid gap-6 lg:grid-cols-12">
        {/* Normal Tuesday */}
        <div className="print-break-avoid rounded-3xl border border-rule bg-paper p-6 shadow-card lg:col-span-6">
          <div className="flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent2">
            <Clock className="h-3.5 w-3.5" />
            A Normal Tuesday · Oct 2027
          </div>
          <h2 className="font-display mt-1.5 text-2xl font-semibold text-ink">
            What actually changed in daily life
          </h2>

          <ol className="mt-5 space-y-4">
            {board.tuesdaySnapshot.map((slot, idx) => (
              <li
                key={idx}
                className="flex gap-4 border-b border-rule/70 pb-3.5 last:border-b-0 last:pb-0"
              >
                <span className="w-12 shrink-0 font-mono-meta text-xs font-semibold text-accent">
                  {slot.time}
                </span>
                <div>
                  <div className="text-sm font-semibold text-ink">{slot.activity}</div>
                  <p className="mt-0.5 text-xs text-muted">{slot.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Anti-Goals Ledger */}
        <div className="print-break-avoid flex flex-col rounded-3xl border border-rule bg-surface/60 p-6 shadow-card lg:col-span-6">
          <div className="flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent">
            <Ban className="h-3.5 w-3.5" />
            Anti-Goals Ledger
          </div>
          <h2 className="font-display mt-1.5 text-2xl font-semibold text-ink">
            What I am saying NO to in 2027
          </h2>

          <ul className="mt-5 flex-1 space-y-3">
            {board.antiGoals.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-rule bg-paper p-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{item.statement}</p>
                  <p className="mt-1 text-xs text-muted">{item.whyItMatters}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveAntiGoal(item.id)}
                  className="no-print shrink-0 rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-accent"
                  aria-label="Remove anti-goal"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
            {activeTwist && (
              <li className="rounded-2xl border border-dashed border-accent/60 bg-accent/[0.06] p-3.5">
                <span className="font-mono-meta text-[9px] font-semibold uppercase tracking-[0.12em] text-accent">
                  Added From Plot Twist
                </span>
                <p className="mt-1 text-sm font-semibold text-ink">{activeTwist.newAntiGoal}</p>
              </li>
            )}
          </ul>

          {/* Add Custom Anti-Goal */}
          <div className="no-print mt-4 flex gap-2">
            <input
              type="text"
              value={newAntiGoal}
              onChange={(e) => setNewAntiGoal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddAntiGoal();
              }}
              placeholder="Add another boundary you'll protect..."
              className="flex-1 rounded-full border border-rule bg-paper px-4 py-2 text-xs text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddAntiGoal}
              className="inline-flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition hover:bg-accent"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
