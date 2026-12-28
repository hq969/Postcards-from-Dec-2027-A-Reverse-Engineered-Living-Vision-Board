/**
 * Regenerates the 3 showcase cover artworks using OpenAI's image model (gpt-image-1).
 *
 * Usage:
 *   1. Copy .env.example to .env.local and add your OPENAI_API_KEY
 *   2. Run: npm run generate:demo
 *
 * Saves PNG files to public/images/cover-linen.png, cover-kyoto.png, cover-risograph.png.
 * Update shared/themes.ts + src/data/demoBoards.ts extensions to .png after running.
 */
import fs from 'node:fs';
import path from 'node:path';
import OpenAI from 'openai';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const apiKey = process.env.OPENAI_API_KEY?.trim();
if (!apiKey || apiKey === 'your_openai_api_key_here') {
  console.error('Missing OPENAI_API_KEY in environment or .env.local.');
  process.exit(1);
}

const model = process.env.OPENAI_IMAGE_MODEL?.trim() || 'gpt-image-1';
const outDir = path.resolve(process.cwd(), 'public/images');
fs.mkdirSync(outDir, { recursive: true });

const client = new OpenAI({ apiKey });

const jobs = [
  {
    file: 'cover-linen.png',
    prompt:
      'Editorial Kinfolk-style 35mm film photograph of a sunlit minimalist wooden studio desk at golden hour, open linen-bound notebook with a brass fountain pen, speckled ceramic espresso cup, closed matte graphite laptop, warm ivory limewash plaster wall with soft dappled botanical shadows, terracotta vase with olive branch. Calm, timeless magazine cover composition. NO text, NO words, NO letters, NO logos, NO watermarks.',
  },
  {
    file: 'cover-kyoto.png',
    prompt:
      'Minimalist Japanese architectural editorial photograph of a tranquil Kyoto reading room overlooking misty blue-indigo layered hills at sunrise, warm shoji washi paper screen casting geometric morning light, low natural cedar table with a deep Prussian indigo ceramic teapot, two small cups, an unlined sketchbook with wooden pencil, and one bright persimmon fruit. NO text, NO words, NO letters, NO calligraphy, NO watermarks.',
  },
  {
    file: 'cover-risograph.png',
    prompt:
      'Tactile mid-century risograph screenprint illustration on warm off-white archival newsprint showing a scenic coastal cliffside running trail curving toward a sunlit creative studio cottage with a rooftop terrace overlooking ocean waves and rising sun, rich halftone ink grain, restrained palette of terracotta coral, deep cobalt blue, ochre gold, and pine green. NO text, NO words, NO letters, NO watermarks.',
  },
];

for (const job of jobs) {
  console.log(`Generating ${job.file} with ${model}...`);
  const res = await client.images.generate({
    model,
    prompt: job.prompt,
    size: '1536x1024',
    quality: 'medium',
  });
  const b64 = res.data?.[0]?.b64_json;
  if (!b64) {
    throw new Error(`No image payload returned for ${job.file}`);
  }
  const dest = path.join(outDir, job.file);
  fs.writeFileSync(dest, Buffer.from(b64, 'base64'));
  console.log(`Saved ${dest}`);
}

console.log('Done! Remember to update coverImage paths in shared/themes.ts and src/data/demoBoards.ts to .png.');
