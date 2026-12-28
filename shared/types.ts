import { z } from 'zod';

export type AestheticId = 'linen' | 'kyoto' | 'risograph';
export type ToneId = 'warm' | 'bold' | 'stoic';
export type BudgetId = 'bootstrapped' | 'mindful' | 'invested';
export type PillarKey = 'work' | 'health' | 'joy' | 'people';
export type EngineSource = 'demo' | 'openai' | 'gemini-prototype' | 'local-synthesizer';

export const AestheticSchema = z.enum(['linen', 'kyoto', 'risograph']);
export const ToneSchema = z.enum(['warm', 'bold', 'stoic']);
export const BudgetSchema = z.enum(['bootstrapped', 'mindful', 'invested']);
export const PillarKeySchema = z.enum(['work', 'health', 'joy', 'people']);

export const BoardInputSchema = z.object({
  creatorName: z.string().trim().min(1, 'Add a name or alias').max(60),
  currentChapter: z.string().trim().min(4, 'Share a short snapshot of today').max(140),
  boldDream: z.string().trim().min(6, 'Describe your boldest 2027 dream').max(220),
  biggestFear: z.string().trim().min(4, 'Name the obstacle most likely to derail you').max(180),
  weeklyHours: z.number().int().min(3).max(25),
  budget: BudgetSchema,
  aesthetic: AestheticSchema,
  tone: ToneSchema,
  pillars: z.object({
    work: z.string().trim().min(3, 'Add a Work & Craft intention').max(180),
    health: z.string().trim().min(3, 'Add a Health & Energy intention').max(180),
    joy: z.string().trim().min(3, 'Add a Joy & Curiosity intention').max(180),
    people: z.string().trim().min(3, 'Add a People & Home intention').max(180),
  }),
});

export type BoardInput = z.infer<typeof BoardInputSchema>;

export const PillarPlanSchema = z.object({
  key: PillarKeySchema,
  label: z.string(),
  headline: z.string(),
  proofOfWork: z.string(),
  metric: z.string(),
  firstWeekAction: z.string(),
  weeklyHours: z.number().min(0.5).max(16),
  completed: z.boolean().optional().default(false),
});

export type PillarPlan = z.infer<typeof PillarPlanSchema>;

export const QuarterMilestoneSchema = z.object({
  quarter: z.enum(['Q1', 'Q2', 'Q3', 'Q4']),
  seasonTitle: z.string(),
  dateRange: z.string(),
  theme: z.string(),
  milestones: z.array(z.string()).min(2).max(4),
  riskWatch: z.string(),
  weeklyFocus: z.string(),
  originalMilestones: z.array(z.string()).optional(),
});

export type QuarterMilestone = z.infer<typeof QuarterMilestoneSchema>;

export const TuesdaySlotSchema = z.object({
  time: z.string(),
  activity: z.string(),
  note: z.string(),
});

export type TuesdaySlot = z.infer<typeof TuesdaySlotSchema>;

export const AntiGoalSchema = z.object({
  id: z.string(),
  statement: z.string(),
  whyItMatters: z.string(),
});

export type AntiGoal = z.infer<typeof AntiGoalSchema>;

export const TwistAdjustmentSchema = z.object({
  quarter: z.enum(['Q1', 'Q2', 'Q3', 'Q4']),
  before: z.string(),
  after: z.string(),
});

export const PlotTwistRecordSchema = z.object({
  id: z.string(),
  curveball: z.string(),
  appliedAt: z.string(),
  resilienceHeadline: z.string(),
  postcardPS: z.string(),
  newAntiGoal: z.string(),
  adjustments: z.array(TwistAdjustmentSchema).min(2).max(4),
});

export type PlotTwistRecord = z.infer<typeof PlotTwistRecordSchema>;

export const VisionBoardSchema = z.object({
  id: z.string(),
  issueNumber: z.string(),
  locationStamp: z.string(),
  personaTag: z.string().optional(),
  title: z.string(),
  subtitle: z.string(),
  coverImage: z.string(),
  coverImageAlt: z.string(),
  aesthetic: AestheticSchema,
  tone: ToneSchema,
  creatorName: z.string(),
  currentChapter: z.string(),
  boldDream: z.string(),
  biggestFear: z.string(),
  weeklyHours: z.number().min(3).max(25),
  budget: BudgetSchema,
  postcardGreeting: z.string(),
  postcardBody: z.array(z.string()).min(2).max(4),
  postcardSignoff: z.string(),
  feasibilityScore: z.number().int().min(0).max(100),
  feasibilitySummary: z.string(),
  pillars: z.array(PillarPlanSchema).length(4),
  quarters: z.array(QuarterMilestoneSchema).length(4),
  antiGoals: z.array(AntiGoalSchema).min(2).max(8),
  tuesdaySnapshot: z.array(TuesdaySlotSchema).min(4).max(6),
  twists: z.array(PlotTwistRecordSchema).optional().default([]),
  engineSource: z.enum(['demo', 'openai', 'gemini-prototype', 'local-synthesizer']),
  engineNote: z.string().optional(),
  createdAt: z.string(),
});

export type VisionBoard = z.infer<typeof VisionBoardSchema>;

export const GeneratedBoardPayloadSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  locationStamp: z.string(),
  postcardGreeting: z.string(),
  postcardBody: z.array(z.string()).min(2).max(4),
  postcardSignoff: z.string(),
  feasibilitySummary: z.string(),
  pillars: z.array(
    z.object({
      key: PillarKeySchema,
      label: z.string(),
      headline: z.string(),
      proofOfWork: z.string(),
      metric: z.string(),
      firstWeekAction: z.string(),
      weeklyHours: z.number().min(0.5).max(16),
    })
  ).length(4),
  quarters: z.array(
    z.object({
      quarter: z.enum(['Q1', 'Q2', 'Q3', 'Q4']),
      seasonTitle: z.string(),
      dateRange: z.string(),
      theme: z.string(),
      milestones: z.array(z.string()).min(2).max(4),
      riskWatch: z.string(),
      weeklyFocus: z.string(),
    })
  ).length(4),
  antiGoals: z.array(
    z.object({
      statement: z.string(),
      whyItMatters: z.string(),
    })
  ).min(3).max(5),
  tuesdaySnapshot: z.array(TuesdaySlotSchema).min(4).max(6),
});

export const TwistRequestSchema = z.object({
  board: VisionBoardSchema,
  curveball: z.string().trim().min(4, 'Describe the curveball').max(200),
});

export type TwistRequest = z.infer<typeof TwistRequestSchema>;

export const GeneratedTwistPayloadSchema = z.object({
  resilienceHeadline: z.string(),
  postcardPS: z.string(),
  newAntiGoal: z.string(),
  adjustments: z.array(TwistAdjustmentSchema).min(2).max(4),
});

export interface ServerStatus {
  activeProvider: 'openai' | 'gemini-prototype' | 'local-synthesizer';
  hasOpenAI: boolean;
  hasGemini: boolean;
  imagesEnabled: boolean;
  model: string;
  imageModel: string;
}
