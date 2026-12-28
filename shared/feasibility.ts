import type { BudgetId, PillarKey } from './types.js';

export interface FeasibilityResult {
  score: number;
  label: 'Grounded' | 'Ambitious' | 'Overcommitted';
  summary: string;
  requiredHours: number;
  availableHours: number;
  allocations: Record<PillarKey, number>;
}

const HIGH_LOAD_WORDS = [
  'marathon',
  'startup',
  'saas',
  'book',
  'novel',
  'quit job',
  'company',
  'degree',
  'phd',
  'fluent',
  'daily',
  'every day',
  '100',
  'million',
  'pivot',
  'relocate',
  'move abroad',
  'build app',
  'launch',
  'full-time',
  'ironman',
  'triathlon',
];

function estimatePillarWeight(text: string): number {
  const lower = text.toLowerCase();
  let weight = 2.0;
  for (const word of HIGH_LOAD_WORDS) {
    if (lower.includes(word)) {
      weight += 0.9;
    }
  }
  const wordCount = lower.split(/\s+/).filter(Boolean).length;
  if (wordCount > 14) weight += 0.4;
  return Math.min(weight, 6.2);
}

export function calculateFeasibility(
  pillars: Record<PillarKey, string>,
  weeklyHours: number,
  budget: BudgetId,
  biggestFear: string
): FeasibilityResult {
  const weights: Record<PillarKey, number> = {
    work: Math.max(1.8, estimatePillarWeight(pillars.work) * 1.15),
    health: Math.max(1.5, estimatePillarWeight(pillars.health) * 0.95),
    joy: Math.max(1.0, estimatePillarWeight(pillars.joy) * 0.7),
    people: Math.max(1.0, estimatePillarWeight(pillars.people) * 0.65),
  };

  const budgetRelief = budget === 'invested' ? 0.88 : budget === 'mindful' ? 0.95 : 1.0;
  const rawRequired = (weights.work + weights.health + weights.joy + weights.people) * budgetRelief;
  const fearPenalty = /burnout|exhaust|quit|overwhelm|busy|time|procrastin/i.test(biggestFear) ? 3 : 0;

  const ratio = weeklyHours / Math.max(rawRequired, 1);
  let score = Math.round(
    ratio >= 1.3
      ? 91 - Math.min(6, (ratio - 1.3) * 4)
      : ratio >= 1.0
        ? 78 + (ratio - 1.0) * 43
        : ratio >= 0.75
          ? 56 + (ratio - 0.75) * 88
          : Math.max(24, 30 + ratio * 34)
  );
  score = Math.max(22, Math.min(96, score - fearPenalty));

  const label: FeasibilityResult['label'] =
    score >= 76 ? 'Grounded' : score >= 55 ? 'Ambitious' : 'Overcommitted';

  const weightSum = weights.work + weights.health + weights.joy + weights.people;
  const roundHalf = (val: number) => Math.max(0.5, Math.round(val * 2) / 2);

  const allocations: Record<PillarKey, number> = {
    work: roundHalf((weights.work / weightSum) * weeklyHours),
    health: roundHalf((weights.health / weightSum) * weeklyHours),
    joy: roundHalf((weights.joy / weightSum) * weeklyHours),
    people: roundHalf((weights.people / weightSum) * weeklyHours),
  };

  // Reconcile rounding delta so the 4 pillars always sum exactly to weeklyHours
  const sum = allocations.work + allocations.health + allocations.joy + allocations.people;
  const delta = Math.round((weeklyHours - sum) * 2) / 2;
  if (delta !== 0) {
    const adjustedWork = allocations.work + delta;
    if (adjustedWork >= 0.5) {
      allocations.work = adjustedWork;
    } else {
      allocations.health = Math.max(0.5, allocations.health + delta);
    }
  }

  const summary =
    label === 'Grounded'
      ? `At ${weeklyHours} hrs/week, your 4 pillars fit with healthy recovery margin—enough room to survive real-life dips without abandoning Q3.`
      : label === 'Ambitious'
        ? `At ${weeklyHours} hrs/week, this is achievable if you fiercely protect focus blocks and keep Joy + People lightweight during peak Work sprints.`
        : `Your goals want ~${Math.ceil(rawRequired)} hrs/week, but you budgeted ${weeklyHours} hrs/week. Shrink scope by 30% in Q1 or stagger one big goal to Q3.`;

  return {
    score,
    label,
    summary,
    requiredHours: Math.round(rawRequired * 10) / 10,
    availableHours: weeklyHours,
    allocations,
  };
}
