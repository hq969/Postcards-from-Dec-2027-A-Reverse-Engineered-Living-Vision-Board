import { calculateFeasibility } from './feasibility.js';
import { PILLAR_META, THEMES } from './themes.js';
import type { BoardInput, PlotTwistRecord, VisionBoard } from './types.js';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function cleanSnippet(text: string, fallback: string): string {
  const trimmed = text.trim().replace(/[.!?]+$/, '');
  return trimmed.length > 0 ? trimmed : fallback;
}

function shorten(text: string, maxLen: number): string {
  const cleaned = cleanSnippet(text, '');
  if (cleaned.length <= maxLen) return cleaned;
  const slice = cleaned.slice(0, maxLen).replace(/\s+\S*$/, '');
  return `${slice}…`;
}

function firstPhrase(text: string): string {
  const cleaned = cleanSnippet(text, 'your flagship goal');
  return shorten(cleaned.split(/,| and | while | without /i)[0] || cleaned, 48);
}

function gerundizePhrase(text: string): string {
  const cleaned = cleanSnippet(text, 'building a calmer, prouder year');
  const words = cleaned.split(/\s+/);
  const first = words[0]?.toLowerCase() ?? '';
  const verbMap: Record<string, string> = {
    launch: 'launching',
    ship: 'shipping',
    build: 'building',
    run: 'running',
    write: 'writing',
    finish: 'finishing',
    print: 'printing',
    host: 'hosting',
    create: 'creating',
    land: 'landing',
    pivot: 'pivoting',
    publish: 'publishing',
    learn: 'learning',
    grow: 'growing',
    make: 'making',
    design: 'designing',
    move: 'moving',
    start: 'starting',
    quit: 'leaving',
    protect: 'protecting',
    reach: 'reaching',
  };
  if (verbMap[first]) {
    words[0] = verbMap[first];
    return words.join(' ');
  }
  return cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
}

function buildEditorialTitle(workPhrase: string): string {
  // Break cleanly before trailing clauses so headlines never end with dangling prepositions or ellipses
  const headClause = workPhrase
    .split(/\s+(?:with|using|used|reaching|without|that|for|while|through|by|to)\s+/i)[0]
    .replace(/^(a|an|the|my|our|to)\s+/i, '')
    .replace(/[,:;—–-]+$/, '')
    .trim();

  const words = headClause.split(/\s+/).filter(Boolean).slice(0, 6);
  const cleanPhrase = words.join(' ').replace(/…$/, '').trim() || 'Calm Craft';

  const titleCase = (s: string) =>
    s
      .split(/\s+/)
      .map((w, i) => {
        const lower = w.toLowerCase();
        if (i > 0 && ['a', 'an', 'the', 'of', 'in', 'to', 'on', 'for', 'my', 'v1'].includes(lower)) {
          return lower;
        }
        return w.charAt(0).toUpperCase() + w.slice(1);
      })
      .join(' ');

  if (/^(ship|launch|build|run|write|publish|learn|finish|create|print|host|pivot|move|land|lift|quit|protect|reach|grow|start|make|design)\b/i.test(cleanPhrase)) {
    return titleCase(`The Year We ${cleanPhrase}`);
  }
  return titleCase(`The Year of ${cleanPhrase}`);
}

function pickToneCopy(input: BoardInput) {
  const name = cleanSnippet(input.creatorName, 'Friend');
  const dreamGerund = gerundizePhrase(input.boldDream);
  const fear = cleanSnippet(input.biggestFear, 'losing momentum midway through');
  const current = cleanSnippet(input.currentChapter, 'standing at the edge of a new chapter');

  if (input.tone === 'bold') {
    return {
      greeting: `Hey ${name} — look what we pulled off.`,
      body: [
        `Twelve months ago, your snapshot read: "${current}." You bet on ${dreamGerund} with just ${input.weeklyHours} focused hours a week. No magic sprint showed up. You just kept showing up on quiet Tuesdays.`,
        `Remember how convinced you were that "${fear}" would wreck the whole year? It did try—twice. The difference in 2027 was refusing to turn a missed week into a quit month.`,
        `Tonight on December 31, the proof isn't a mood board taped to a wall. It's the work you finished, the energy you still have, and the people sitting around your table.`,
      ],
      signoff: `Still cheering loudest for you, ${name} (Dec 31, 2027)`,
    };
  }

  if (input.tone === 'stoic') {
    return {
      greeting: `${name}, a quiet note from the far side of the year.`,
      body: [
        `You began 2027 here: "${current}." Carrying one real constraint—${input.weeklyHours} hours a week—and one clear standard: ${dreamGerund}. Most weeks looked unremarkable. That was the point.`,
        `When "${fear}" surfaced, you did not negotiate with panic. You lowered the daily floor, dropped the non-essential promises, and let repetition do the heavy lifting.`,
        `From December 31, the year reads as remarkably simple: fewer ambitions, kept more honestly. What remains is durable.`,
      ],
      signoff: `With steady gratitude, Your Dec 2027 Self`,
    };
  }

  return {
    greeting: `Dear ${name}, it actually happened—just quieter than we expected.`,
    body: [
      `I'm writing from the last evening of 2027, looking back at where we began ("${current}") and wondering whether ${input.weeklyHours} hours a week would really be enough for ${dreamGerund}. It was—once we stopped trying to do everything at once.`,
      `The part I'm proudest of isn't the highlight reel. It's how you handled "${fear}." Every time the old urgency crept in, you chose the smaller honest step instead of burning the calendar down.`,
      `You didn't become a different person in 2027. You just built weeks that actually belonged to the life you kept describing.`,
    ],
    signoff: `Proud of how gently we kept going, ${name} · Dec 31, 2027`,
  };
}

export function synthesizeVisionBoard(input: BoardInput, coverImageOverride?: string): VisionBoard {
  const theme = THEMES[input.aesthetic];
  const feas = calculateFeasibility(input.pillars, input.weeklyHours, input.budget, input.biggestFear);
  const letter = pickToneCopy(input);

  const workPhrase = firstPhrase(input.pillars.work);
  const healthPhrase = firstPhrase(input.pillars.health);
  const joyPhrase = firstPhrase(input.pillars.joy);
  const peoplePhrase = firstPhrase(input.pillars.people);

  const fearShort = shorten(input.biggestFear, 64);
  const issueNum = String(Math.floor(10 + Math.random() * 89)).padStart(2, '0');

  const budgetNote =
    input.budget === 'bootstrapped'
      ? 'using free tools and library resources'
      : input.budget === 'mindful'
        ? 'investing selectively in one high-leverage tool or course'
        : 'funding the right coaching, gear, or dedicated space';

  return {
    id: makeId('issue'),
    issueNumber: `ISSUE ${issueNum} · CUSTOM`,
    locationStamp: 'POSTMARKED DEC 31, 2027',
    personaTag: `${input.creatorName}'s Edition`,
    title: buildEditorialTitle(workPhrase),
    subtitle: `How ${input.creatorName} protected ${input.weeklyHours} hrs/week to turn "${shorten(input.boldDream, 72)}" into lived proof.`,
    coverImage: coverImageOverride ?? theme.coverImage,
    coverImageAlt: theme.coverAlt,
    aesthetic: input.aesthetic,
    tone: input.tone,
    creatorName: input.creatorName,
    currentChapter: input.currentChapter,
    boldDream: input.boldDream,
    biggestFear: input.biggestFear,
    weeklyHours: input.weeklyHours,
    budget: input.budget,
    postcardGreeting: letter.greeting,
    postcardBody: letter.body,
    postcardSignoff: letter.signoff,
    feasibilityScore: feas.score,
    feasibilitySummary: feas.summary,
    pillars: [
      {
        key: 'work',
        label: PILLAR_META.work.label,
        headline: shorten(input.pillars.work, 72),
        proofOfWork: `By Dec 2027, there is a visible, shareable artifact proving "${workPhrase}"—built ${budgetNote}.`,
        metric: `~${feas.allocations.work} hrs/wk protected in 2 calendar blocks`,
        firstWeekAction: `Block two 90-minute focus sessions on next week's calendar and write the smallest ugly draft of "${shorten(workPhrase, 36)}."`,
        weeklyHours: feas.allocations.work,
        completed: false,
      },
      {
        key: 'health',
        label: PILLAR_META.health.label,
        headline: shorten(input.pillars.health, 72),
        proofOfWork: `Energy feels steady by Friday evening because "${healthPhrase}" became default rhythm rather than a crash challenge.`,
        metric: `~${feas.allocations.health} hrs/wk + 80% weekly floor consistency`,
        firstWeekAction: `Define the "minimum viable 20-minute version" of "${shorten(healthPhrase, 34)}" for low-energy days and complete it 3 times.`,
        weeklyHours: feas.allocations.health,
        completed: false,
      },
      {
        key: 'joy',
        label: PILLAR_META.joy.label,
        headline: shorten(input.pillars.joy, 72),
        proofOfWork: `Curiosity has zero KPIs—you have photos, recipes, notes, or keepsakes from "${joyPhrase}" made strictly for delight.`,
        metric: `~${feas.allocations.joy} hrs/wk guarded as phone-free play`,
        firstWeekAction: `Schedule one 60-minute weekend date strictly for "${shorten(joyPhrase, 36)}" with zero expectation of sharing it online.`,
        weeklyHours: feas.allocations.joy,
        completed: false,
      },
      {
        key: 'people',
        label: PILLAR_META.people.label,
        headline: shorten(input.pillars.people, 72),
        proofOfWork: `Your calendar holds actual dates and memories around "${peoplePhrase}" instead of good intentions.`,
        metric: `~${feas.allocations.people} hrs/wk of unhurried presence`,
        firstWeekAction: `Send one specific message today locking a real date for "${shorten(peoplePhrase, 38)}"—not "we should catch up sometime."`,
        weeklyHours: feas.allocations.people,
        completed: false,
      },
    ],
    quarters: [
      {
        quarter: 'Q1',
        seasonTitle: 'Floor & Foundation',
        dateRange: 'Jan – Mar 2027',
        theme: 'Build the repeatable weekly container before chasing big numbers.',
        milestones: [
          `Establish a steady ${input.weeklyHours} hr/week rhythm with fixed anchor days.`,
          `Ship version 0.1 of "${shorten(workPhrase, 44)}" into the hands of 3 trusted reviewers.`,
          `Install the bare-minimum floor for "${shorten(healthPhrase, 44)}" and track streaks loosely.`,
        ],
        riskWatch: `Watch for over-planning in late January. Early warning sign: "${fearShort}."`,
        weeklyFocus: `First 12 weeks: consistency beats intensity 10-to-1.`,
      },
      {
        quarter: 'Q2',
        seasonTitle: 'Proof & Friction',
        dateRange: 'Apr – Jun 2027',
        theme: 'Turn rough drafts into real-world feedback—and survive the first dip.',
        milestones: [
          `Collect honest external feedback on "${shorten(workPhrase, 42)}" and prune half the extras.`,
          `Complete one joyful midpoint artifact linked to "${shorten(joyPhrase, 42)}."`,
          `Run a mid-year review honoring "${shorten(peoplePhrase, 42)}" without cancelling for deadlines.`,
        ],
        riskWatch: `May slump alert—if energy drops, cut scope to 60% instead of pausing completely.`,
        weeklyFocus: `Keep one "bad-day floor" week ready so setbacks stay tiny.`,
      },
      {
        quarter: 'Q3',
        seasonTitle: 'Compounding & Depth',
        dateRange: 'Jul – Sep 2027',
        theme: 'Double down on what actually worked; stop dragging dead experiments.',
        milestones: [
          `Refine your core output around "${shorten(workPhrase, 44)}" toward finished showcase quality.`,
          `Protect recovery habits supporting "${shorten(healthPhrase, 44)}" through late-summer schedule shifts.`,
          `Document lessons in public or a private annual notebook before autumn rushes in.`,
        ],
        riskWatch: `Avoid shiny-object pivots in August—new side quests belong in the 2028 parking lot.`,
        weeklyFocus: `Finish what is already 60% built before starting anything new.`,
      },
      {
        quarter: 'Q4',
        seasonTitle: 'Harvest & Closure',
        dateRange: 'Oct – Dec 2027',
        theme: 'Wrap the flagship cleanly, celebrate with your people, write the postcard.',
        milestones: [
          `Close the loop on "${shorten(input.boldDream, 52)}" with a concrete public or personal milestone.`,
          `Share gratitude and tangible time with the people in "${shorten(peoplePhrase, 40)}."`,
          `Archive your 2027 keepsake notes and write your December 31 reflection.`,
        ],
        riskWatch: `December fatigue tries to rewrite a strong year as unfinished—freeze scope by Nov 15.`,
        weeklyFocus: `End with energy left in the tank for January 2028.`,
      },
    ],
    antiGoals: [
      {
        id: makeId('anti'),
        statement: `Say NO to shiny new side projects until "${shorten(workPhrase, 36)}" hits its Q3 checkpoint.`,
        whyItMatters: `Unfocused starts steal the exact ${input.weeklyHours} hrs/week your flagship needs.`,
      },
      {
        id: makeId('anti'),
        statement: `Stop resetting to zero after a messy week caused by "${shorten(fearShort, 40)}."`,
        whyItMatters: `A 40% week keeps the chain alive; perfectionism breaks the whole quarter.`,
      },
      {
        id: makeId('anti'),
        statement: `Skip saying yes to low-joy obligations that crowd out "${shorten(joyPhrase, 32)}" and rest.`,
        whyItMatters: `Guarded delight is fuel, not a prize you earn only after exhaustion.`,
      },
      {
        id: makeId('anti'),
        statement: `Drop guilt about slower pace—your ${input.budget} budget and real schedule are features, not flaws.`,
        whyItMatters: `Honest constraints breed creative focus.`,
      },
    ],
    tuesdaySnapshot: [
      { time: '07:15', activity: 'Unhurried start & sunlight', note: `Phone stays outside reach during the first 25 minutes—fuels "${shorten(healthPhrase, 30)}."` },
      { time: '07:45', activity: 'Anchor Craft Block (75 min)', note: `Deep progress on "${shorten(workPhrase, 34)}" before messages open.` },
      { time: '12:30', activity: 'Reset walk & real lunch', note: 'Protects afternoon clarity instead of working through exhaustion.' },
      { time: '18:30', activity: 'Presence & Joy Window', note: `Space reserved for "${shorten(peoplePhrase, 28)}" or "${shorten(joyPhrase, 28)}."` },
      { time: '22:15', activity: 'Two-line shutdown note', note: 'Write tomorrow’s single must-win step so sleep stays quiet.' },
    ],
    twists: [],
    engineSource: 'local-synthesizer',
    engineNote: 'Generated cleanly with the built-in Local Synthesizer Engine (add OPENAI_API_KEY on the server to switch to live OpenAI generation).',
    createdAt: new Date().toISOString(),
  };
}

export function synthesizePlotTwist(board: VisionBoard, curveball: string): PlotTwistRecord {
  const cleanCurve = cleanSnippet(curveball, 'an unexpected disruption mid-year');
  const lower = cleanCurve.toLowerCase();

  let strategy = 'Protect the floor and cut secondary scope by 35% for 6 weeks.';
  let antiGoal = `Do NOT try to "make up lost weeks" with punishing midnight catch-up sprints after "${shorten(cleanCurve, 34)}."`;
  let ps = `P.S. When "${cleanCurve}" hit, I thought the whole cover story had collapsed. Instead, shrinking the target for six weeks saved the entire year—and taught me which goals actually mattered.`;

  const q1Orig = board.quarters[0].milestones[0];
  const q2Orig = board.quarters[1].milestones[0];
  const q3Orig = board.quarters[2].milestones[0];
  const q4Orig = board.quarters[3].milestones[0];

  if (/ill|sick|burnout|health|injury|exhaust/.test(lower)) {
    strategy = 'Switch immediately to Recovery Mode (50% output cap), bank sleep first, and slide ambitious peaks by 6 weeks.';
    antiGoal = 'No guilt-driven double shifts to repay time spent healing—recovered energy compounds faster.';
    ps = `P.S. Losing those weeks felt terrifying until we swapped ego for pacing. Rest turned out to be the move that let Q4 actually happen.`;
  } else if (/budget|money|cut|cost|fund|layoff|income/.test(lower)) {
    strategy = 'Freeze paid tooling, pivot to free community/library equivalents, and validate demand before spending a rupee/dollar.';
    antiGoal = 'No buying shiny courses or software to imitate progress while cash is tight.';
    ps = `P.S. Half the budget actually stripped away distraction—the stripped-down version we shipped was sharper than the pricey draft.`;
  } else if (/job|hours|work|spike|move|relocat|family|travel/.test(lower)) {
    strategy = 'Shift into "Tiny Anchor Mode" (3×25-min micro-blocks per week) until the busy season passes, keeping the identity alive.';
    antiGoal = 'No abandoning personal pillars to wait for a mythical quiet month.';
    ps = `P.S. Those 25-minute micro-blocks looked laughably small during the chaos, yet they meant Q3 started at momentum instead of zero.`;
  } else if (/motivat|crash|slump|doubt|fail|reject|quit/.test(lower)) {
    strategy = 'Replace outcome goals with a 14-day curiosity sprint—one ugly draft, one honest conversation, zero scoreboard watching.';
    antiGoal = 'No tearing down the entire 2027 plan because of one bruising week.';
    ps = `P.S. The May slump wasn't a sign to quit—it was just proof you cared enough to try something real. Restarting ugly saved everything.`;
  }

  return {
    id: makeId('twist'),
    curveball: cleanCurve,
    appliedAt: new Date().toISOString(),
    resilienceHeadline: `Plan B Active — ${strategy}`,
    postcardPS: ps,
    newAntiGoal: antiGoal,
    adjustments: [
      {
        quarter: 'Q1',
        before: q1Orig,
        after: `Pre-load a lighter "maintenance floor" version so ${shorten(cleanCurve, 34)} cannot wipe progress.`,
      },
      {
        quarter: 'Q2',
        before: q2Orig,
        after: `Absorb the curveball cleanly: ${strategy}`,
      },
      {
        quarter: 'Q3',
        before: q3Orig,
        after: 'Narrow Q3 to the single highest-value proof-of-work artifact; defer optional stretch extras to 2028.',
      },
      {
        quarter: 'Q4',
        before: q4Orig,
        after: 'Redefine "finished" around the calm, proud core outcome—celebrate resilience over perfection.',
      },
    ],
  };
}
