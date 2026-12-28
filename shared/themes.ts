import type { AestheticId, BudgetId, PillarKey, ToneId } from './types.js';

export interface ThemeConfig {
  id: AestheticId;
  name: string;
  tagline: string;
  coverImage: string;
  coverAlt: string;
  swatch: [string, string, string, string];
  paperHex: string;
  surfaceHex: string;
  inkHex: string;
  mutedHex: string;
  accentHex: string;
  accent2Hex: string;
  ruleHex: string;
  imageStylePrompt: string;
}

export const THEMES: Record<AestheticId, ThemeConfig> = {
  linen: {
    id: 'linen',
    name: 'Editorial Linen',
    tagline: 'Warm archival ivory, terracotta ink, forest quietude',
    coverImage: '/images/cover-linen.jpg',
    coverAlt: 'Minimalist wooden studio desk at golden hour with an open linen notebook, brass pen, and ceramic cup',
    swatch: ['#FAF7F2', '#181614', '#C84B31', '#2D4F43'],
    paperHex: '#FAF7F2',
    surfaceHex: '#F3EDE3',
    inkHex: '#181614',
    mutedHex: '#665E54',
    accentHex: '#C84B31',
    accent2Hex: '#2D4F43',
    ruleHex: '#E2D9CB',
    imageStylePrompt:
      'Editorial Kinfolk-style 35mm film photograph, warm golden hour window light, natural linen and walnut textures, ivory limewash plaster, muted terracotta and deep forest green accents, calm spacious composition, NO text, NO letters, NO numbers, NO watermarks.',
  },
  kyoto: {
    id: 'kyoto',
    name: 'Kyoto Indigo',
    tagline: 'Washi sand, Prussian indigo, calm persimmon warmth',
    coverImage: '/images/cover-kyoto.svg',
    coverAlt: 'Tranquil reading room overlooking misty indigo hills with a low cedar table, ceramic teapot, and sketchbook',
    swatch: ['#F6F4EE', '#172235', '#294C7A', '#C95A2E'],
    paperHex: '#F6F4EE',
    surfaceHex: '#ECEAE1',
    inkHex: '#172235',
    mutedHex: '#596373',
    accentHex: '#294C7A',
    accent2Hex: '#C95A2E',
    ruleHex: '#D7D8D2',
    imageStylePrompt:
      'Minimalist Japanese architectural editorial photograph, misty morning light through shoji screens, natural cedar wood, warm washi sand paper tones, deep Prussian indigo ceramic accents and a subtle persimmon orange highlight, NO text, NO letters, NO calligraphy, NO watermarks.',
  },
  risograph: {
    id: 'risograph',
    name: 'Risograph Dusk',
    tagline: 'Tactile newsprint, cobalt blue, terracotta coral & ochre',
    coverImage: '/images/cover-risograph.svg',
    coverAlt: 'Mid-century risograph art print of a coastal running trail winding toward a sunlit studio rooftop',
    swatch: ['#FBF6EC', '#1E2A44', '#D14F3A', '#1F4B99'],
    paperHex: '#FBF6EC',
    surfaceHex: '#F2EBD9',
    inkHex: '#1E2A44',
    mutedHex: '#63616B',
    accentHex: '#D14F3A',
    accent2Hex: '#1F4B99',
    ruleHex: '#DDD4BE',
    imageStylePrompt:
      'Tactile mid-century risograph screenprint illustration on warm off-white archival newsprint, rich halftone ink grain, restrained palette of terracotta coral, deep cobalt blue, ochre gold, and pine green, joyful optimistic composition, NO text, NO letters, NO numbers, NO watermarks.',
  },
};

export const TONE_LABELS: Record<ToneId, { name: string; desc: string }> = {
  warm: { name: 'Warm & Honest', desc: 'Kind mentor writing from a calmer December' },
  bold: { name: 'Bold & Playful', desc: 'Crisp energy, vivid pride, high momentum' },
  stoic: { name: 'Calm & Stoic', desc: 'Grounded, unsentimental, deeply practical' },
};

export const BUDGET_LABELS: Record<BudgetId, { name: string; tag: string; desc: string }> = {
  bootstrapped: { name: 'Bootstrapped', tag: '$0–$300/yr', desc: 'Free tools, libraries, sweat equity' },
  mindful: { name: 'Mindful', tag: '$300–$2K/yr', desc: 'Targeted tools, gear, or one course' },
  invested: { name: 'Invested', tag: '$2K+/yr', desc: 'Coaching, travel, or dedicated studio budget' },
};

export const PILLAR_META: Record<PillarKey, { label: string; shortLabel: string; colorNote: string; placeholder: string; chips: string[] }> = {
  work: {
    label: 'Work & Craft',
    shortLabel: 'Work',
    colorNote: 'Career, creative output, or flagship build',
    placeholder: 'e.g., Ship one paid micro-product used by 50 real customers',
    chips: [
      'Ship a paid indie tool',
      'Pivot into product design',
      'Publish 12 deep essays',
      'Reach staff-level ownership',
    ],
  },
  health: {
    label: 'Health & Energy',
    shortLabel: 'Health',
    colorNote: 'Strength, sleep, stamina, nervous system',
    placeholder: 'e.g., Run my first half-marathon pain-free and sleep by 11 PM',
    chips: [
      'Run my first half-marathon',
      'Lift 3x/wk for 40 weeks',
      'Protect 7.5 hrs sleep nightly',
      'Quit late-night doomscrolling',
    ],
  },
  joy: {
    label: 'Joy & Curiosity',
    shortLabel: 'Joy',
    colorNote: 'Play, art, travel, non-monetized wonder',
    placeholder: 'e.g., Print a 32-page photo zine and take one solo train trip',
    chips: [
      'Print a 32-page photo zine',
      'Cook 24 regional recipes',
      'Take one solo autumn trip',
      'Learn conversational Japanese',
    ],
  },
  people: {
    label: 'People & Home',
    shortLabel: 'People',
    colorNote: 'Community, family, partner, living space',
    placeholder: 'e.g., Host 8 phone-free dinners and visit parents every quarter',
    chips: [
      'Host 8 phone-free dinners',
      'Visit family every quarter',
      'Build a Sunday walk crew',
      'Declutter home into calm studio',
    ],
  },
};

export const CURVEBALL_PRESETS = [
  'Lost 6 weeks in spring to illness or burnout',
  'Side budget cut in half unexpectedly',
  'Job hours spiked to 50 hrs/week in Q2',
  'Motivation crashed hard in May after a setback',
];
