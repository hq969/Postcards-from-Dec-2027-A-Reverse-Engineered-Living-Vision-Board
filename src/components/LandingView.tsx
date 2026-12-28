import { ArrowRight, BookOpen, CalendarClock, Scale, Shuffle, Sparkles } from 'lucide-react';
import { THEMES } from '../../shared/themes';
import type { VisionBoard } from '../../shared/types';
import { PostmarkStamp } from './PostmarkStamp';

interface LandingViewProps {
  demoBoards: VisionBoard[];
  onSelectBoard: (board: VisionBoard) => void;
  onStartBuilder: () => void;
  onOpenAbout: () => void;
}

export function LandingView({
  demoBoards,
  onSelectBoard,
  onStartBuilder,
  onOpenAbout,
}: LandingViewProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      {/* Editorial Hero */}
      <section className="relative mx-auto max-w-4xl text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rule bg-surface/80 px-3.5 py-1 font-mono-meta text-[11px] uppercase tracking-[0.16em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          2027 Vision Board Challenge · Edition 01
        </div>

        <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-[66px]">
          Write your 2027 <br className="hidden sm:block" />
          <span className="italic font-normal text-accent">from December 31st</span> backward.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          Static mood boards fail by February because they list wishes without trade-offs.
          Give us your real weekly hours, budget, and biggest fear—receive an interactive
          year-in-review magazine spread built to survive plot twists.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onStartBuilder}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-paper shadow-editorial transition hover:-translate-y-0.5 hover:bg-accent sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            Create My 2027 Issue
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectBoard(demoBoards[0])}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/20 bg-paper px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-surface sm:w-auto"
          >
            <BookOpen className="h-4 w-4 text-accent2" />
            Explore Sample Issue
          </button>
        </div>

        <p className="mt-4 font-mono-meta text-[11px] text-muted">
          No sign-up or API key required · Explore 3 complete issues in one click
        </p>
      </section>

      {/* 3 Showcase Demo Issues — Gallery Triptych */}
      <section className="mt-16 sm:mt-20">
        <div className="mb-6 flex flex-col items-start justify-between gap-2 border-b border-rule pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent">
              Instant Judge Showcase
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-ink sm:text-3xl">
              Three complete 2027 editions, ready to open.
            </h2>
          </div>
          <p className="text-xs text-muted sm:text-sm">
            Each edition shifts palette, tone, trade-offs, and keepsake poster.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {demoBoards.map((board, idx) => {
            const theme = THEMES[board.aesthetic];
            return (
              <button
                key={board.id}
                type="button"
                onClick={() => onSelectBoard(board)}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-rule bg-paper text-left shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-editorial"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
                  <img
                    src={board.coverImage}
                    alt={board.coverImageAlt}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
                  <div className="absolute left-3 top-3 rounded-full bg-paper/90 px-2.5 py-1 font-mono-meta text-[10px] font-medium uppercase tracking-[0.12em] text-ink backdrop-blur-sm">
                    {board.issueNumber.split(' · ')[0]} · {board.personaTag}
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-full bg-ink/85 px-2.5 py-1 font-mono-meta text-[10px] font-medium text-paper backdrop-blur-sm">
                    {board.weeklyHours} hrs/wk · {board.feasibilityScore}% fit
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono-meta text-[10px] uppercase tracking-[0.14em] text-muted">
                      {theme.name}
                    </span>
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {theme.swatch.map((hex) => (
                        <span
                          key={hex}
                          className="h-2.5 w-2.5 rounded-full border border-black/10"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-ink transition-colors group-hover:text-accent">
                    {board.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
                    {board.subtitle}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-rule pt-3.5 text-xs font-semibold text-ink">
                    <span>{board.creatorName}</span>
                    <span className="inline-flex items-center gap-1 text-accent transition-transform group-hover:translate-x-1">
                      Read issue <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Why It Works Editorial Band */}
      <section className="mt-20 rounded-3xl border border-rule bg-surface/65 p-6 sm:p-10">
        <div className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-accent2">
              Why It Beats A Mood Board
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold leading-tight text-ink sm:text-3xl">
              Designed for messy March weeks—not just January inspiration.
            </h2>
          </div>
          <PostmarkStamp label="2027 EDITION" dateText="HONEST PLAN" className="hidden md:inline-flex" />
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-accent shadow-sm">
              <Scale className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-ink">Trade-Off Physics</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Slide your real free hours per week (3–25 hrs) and watch the Feasibility Score recalculate live—paired with explicit Anti-Goals you are saying NO to.
            </p>
          </div>
          <div>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-accent2 shadow-sm">
              <Shuffle className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-ink">Plot-Twist Stress Test</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Throw a real curveball—burnout, budget cut, job spike—and watch a resilient Plan B patch every quarter and add a P.S. note to your future postcard.
            </p>
          </div>
          <div>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-ink shadow-sm">
              <CalendarClock className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-ink">Tangible Keepsakes</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Download a frameable 1200×1600 wall poster (PNG), import Q1–Q4 check-ins via .ics calendar, print a magazine PDF, or copy a serverless share link.
            </p>
          </div>
        </div>
      </section>

      {/* Footer colophon */}
      <footer className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-rule pt-6 text-center text-xs text-muted sm:flex-row sm:text-left">
        <p className="font-mono-meta">
          Postcards from Dec 2027 · Built for Handshake AI Skills Studio X OpenAI Challenge
        </p>
        <button
          type="button"
          onClick={onOpenAbout}
          className="underline decoration-rule underline-offset-4 transition hover:text-ink"
        >
          Architecture, OpenAI API & Privacy Notes
        </button>
      </footer>
    </main>
  );
}
