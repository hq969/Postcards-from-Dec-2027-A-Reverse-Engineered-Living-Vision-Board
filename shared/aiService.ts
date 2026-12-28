import OpenAI from 'openai';
import { calculateFeasibility } from './feasibility.js';
import { synthesizePlotTwist, synthesizeVisionBoard } from './synthesizer.js';
import { THEMES } from './themes.js';
import {
  GeneratedBoardPayloadSchema,
  GeneratedTwistPayloadSchema,
  type BoardInput,
  type PlotTwistRecord,
  type ServerStatus,
  type VisionBoard,
} from './types.js';

function readEnv(key: string): string {
  return (process.env[key] ?? '').trim();
}

export function getServerStatus(): ServerStatus {
  const requested = readEnv('AI_PROVIDER').toLowerCase();
  const hasOpenAI = Boolean(readEnv('OPENAI_API_KEY') && readEnv('OPENAI_API_KEY') !== 'your_openai_api_key_here');
  const hasGemini = Boolean(readEnv('GEMINI_API_KEY') && readEnv('GEMINI_API_KEY') !== 'your_local_gemini_key_here');
  const imagesEnabled = hasOpenAI && readEnv('OPENAI_ENABLE_IMAGES').toLowerCase() === 'true';
  const openAIModel = readEnv('OPENAI_MODEL') || 'gpt-4.1-mini';
  const geminiModel = readEnv('GEMINI_MODEL') || 'gemini-2.5-flash';
  const imageModel = readEnv('OPENAI_IMAGE_MODEL') || 'gpt-image-1';

  if (requested === 'gemini' && hasGemini) {
    return {
      activeProvider: 'gemini-prototype',
      hasOpenAI,
      hasGemini,
      imagesEnabled: false,
      model: geminiModel,
      imageModel,
    };
  }

  if (hasOpenAI) {
    return {
      activeProvider: 'openai',
      hasOpenAI,
      hasGemini,
      imagesEnabled,
      model: openAIModel,
      imageModel,
    };
  }

  if (hasGemini) {
    return {
      activeProvider: 'gemini-prototype',
      hasOpenAI,
      hasGemini,
      imagesEnabled: false,
      model: geminiModel,
      imageModel,
    };
  }

  return {
    activeProvider: 'local-synthesizer',
    hasOpenAI,
    hasGemini,
    imagesEnabled: false,
    model: 'deterministic-v1',
    imageModel,
  };
}

function buildBoardPrompt(input: BoardInput, requiredHours: number): string {
  return `You are the editorial director of "Postcards from Dec 2027", a warm, brutally realistic, print-magazine-style reverse-engineered vision board.

Turn the user's real inputs into a JSON object matching the exact schema requested.
Rules:
- NO generic toxic-positivity clichés ("crush it", "unlock your potential", "10x your life").
- Write like an observant human editor looking back from December 31, 2027.
- Reference the user's actual constraints (${input.weeklyHours} hrs/wk available vs ~${requiredHours} hrs/wk estimated), budget (${input.budget}), and biggest fear ("${input.biggestFear}").
- Tone: ${input.tone}.
- Return strictly valid JSON with keys: title, subtitle, locationStamp, postcardGreeting, postcardBody (array of 3 concise paragraphs), postcardSignoff, feasibilitySummary, pillars (exact 4 items in order: work, health, joy, people — each with key, label, headline, proofOfWork, metric, firstWeekAction, weeklyHours), quarters (exact 4 items: Q1, Q2, Q3, Q4 — each with quarter, seasonTitle, dateRange, theme, milestones [3 items], riskWatch, weeklyFocus), antiGoals (4 items: statement, whyItMatters), tuesdaySnapshot (5 time slots: time, activity, note).

User Inputs:
- Name: ${input.creatorName}
- Current chapter: ${input.currentChapter}
- Bold 2027 dream: ${input.boldDream}
- Biggest fear / obstacle: ${input.biggestFear}
- Weekly hours available: ${input.weeklyHours}
- Budget tier: ${input.budget}
- Work & Craft: ${input.pillars.work}
- Health & Energy: ${input.pillars.health}
- Joy & Curiosity: ${input.pillars.joy}
- People & Home: ${input.pillars.people}`;
}

function buildTwistPrompt(board: VisionBoard, curveball: string): string {
  return `You are the resilient strategist for "Postcards from Dec 2027".
A user's 2027 living vision board just hit a real-world curveball: "${curveball}".

Current board summary:
- Title: ${board.title}
- Dream: ${board.boldDream}
- Weekly hours: ${board.weeklyHours}
- Quarters:
${board.quarters.map((q) => `  ${q.quarter} (${q.seasonTitle}): ${q.milestones.join(' | ')}`).join('\n')}

Return strictly valid JSON with keys:
- resilienceHeadline (crisp 1-sentence Plan B title)
- postcardPS (a warm, honest P.S. note from Dec 31, 2027 reflecting on surviving this curveball)
- newAntiGoal (1 sharp boundary that protects recovery)
- adjustments (array of 4 items for Q1, Q2, Q3, Q4, each with: quarter, before, after — where "before" summarizes the old plan and "after" gives the concrete realistic pivot)`;
}

async function callOpenAIJson(prompt: string, systemInstruction: string): Promise<unknown> {
  const client = new OpenAI({ apiKey: readEnv('OPENAI_API_KEY') });
  const model = readEnv('OPENAI_MODEL') || 'gpt-4.1-mini';
  const completion = await client.chat.completions.create({
    model,
    temperature: 0.75,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: prompt },
    ],
  });
  const text = completion.choices[0]?.message?.content ?? '';
  return JSON.parse(text);
}

async function tryGenerateOpenAICover(input: BoardInput): Promise<string | undefined> {
  if (readEnv('OPENAI_ENABLE_IMAGES').toLowerCase() !== 'true') return undefined;
  if (!readEnv('OPENAI_API_KEY')) return undefined;
  try {
    const client = new OpenAI({ apiKey: readEnv('OPENAI_API_KEY') });
    const theme = THEMES[input.aesthetic];
    const imageModel = readEnv('OPENAI_IMAGE_MODEL') || 'gpt-image-1';
    const prompt = `${theme.imageStylePrompt} Visual metaphor inspired by: ${input.boldDream} and ${input.pillars.joy}. Quiet, tasteful magazine cover photograph or print art. Zero text.`;
    const res = await client.images.generate({
      model: imageModel,
      prompt,
      size: '1536x1024',
      quality: 'medium',
    });
    const first = res.data?.[0];
    if (first?.b64_json) {
      return `data:image/png;base64,${first.b64_json}`;
    }
    if (first?.url) {
      return first.url;
    }
    return undefined;
  } catch (err) {
    console.warn('[OpenAI image generation fallback]', err instanceof Error ? err.message : err);
    return undefined;
  }
}

async function callGeminiJson(prompt: string): Promise<unknown> {
  const apiKey = readEnv('GEMINI_API_KEY');
  const model = readEnv('GEMINI_MODEL') || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.75,
        responseMimeType: 'application/json',
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`Gemini API returned ${res.status}`);
  }
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return JSON.parse(text);
}

export async function generateBoardWithAI(input: BoardInput): Promise<VisionBoard> {
  const status = getServerStatus();
  const feas = calculateFeasibility(input.pillars, input.weeklyHours, input.budget, input.biggestFear);
  const prompt = buildBoardPrompt(input, feas.requiredHours);
  const theme = THEMES[input.aesthetic];

  if (status.activeProvider === 'local-synthesizer') {
    return synthesizeVisionBoard(input);
  }

  try {
    const [rawJson, generatedCover] = await Promise.all([
      status.activeProvider === 'openai'
        ? callOpenAIJson(prompt, 'Respond with a single valid JSON object matching the exact requested keys.')
        : callGeminiJson(prompt),
      status.activeProvider === 'openai' ? tryGenerateOpenAICover(input) : Promise.resolve(undefined),
    ]);

    const parsed = GeneratedBoardPayloadSchema.parse(rawJson);
    const id = `issue-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

    return {
      id,
      issueNumber: `ISSUE ${String(Math.floor(10 + Math.random() * 89)).padStart(2, '0')} · LIVE`,
      locationStamp: parsed.locationStamp,
      personaTag: `${input.creatorName}'s Edition`,
      title: parsed.title,
      subtitle: parsed.subtitle,
      coverImage: generatedCover ?? theme.coverImage,
      coverImageAlt: generatedCover ? `Custom artwork inspired by ${input.boldDream}` : theme.coverAlt,
      aesthetic: input.aesthetic,
      tone: input.tone,
      creatorName: input.creatorName,
      currentChapter: input.currentChapter,
      boldDream: input.boldDream,
      biggestFear: input.biggestFear,
      weeklyHours: input.weeklyHours,
      budget: input.budget,
      postcardGreeting: parsed.postcardGreeting,
      postcardBody: parsed.postcardBody,
      postcardSignoff: parsed.postcardSignoff,
      feasibilityScore: feas.score,
      feasibilitySummary: parsed.feasibilitySummary,
      pillars: parsed.pillars.map((p) => ({ ...p, completed: false })),
      quarters: parsed.quarters,
      antiGoals: parsed.antiGoals.map((a, idx) => ({
        id: `anti-${idx}-${Date.now().toString(36)}`,
        ...a,
      })),
      tuesdaySnapshot: parsed.tuesdaySnapshot,
      twists: [],
      engineSource: status.activeProvider,
      engineNote:
        status.activeProvider === 'openai'
          ? `Crafted live with OpenAI (${status.model})${generatedCover ? ` + ${status.imageModel} cover art` : ''}.`
          : `Local prototype adapter (${status.model}). Switch AI_PROVIDER=openai before final contest submission.`,
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn('[AI generation failed, using local synthesizer]', err instanceof Error ? err.message : err);
    const fallback = synthesizeVisionBoard(input);
    fallback.engineNote = 'Live AI provider was temporarily unavailable—generated cleanly using our Local Synthesizer fallback so your flow never stalls.';
    return fallback;
  }
}

export async function generateTwistWithAI(
  board: VisionBoard,
  curveball: string
): Promise<{ twist: PlotTwistRecord; source: VisionBoard['engineSource'] }> {
  const status = getServerStatus();
  if (status.activeProvider === 'local-synthesizer') {
    return { twist: synthesizePlotTwist(board, curveball), source: 'local-synthesizer' };
  }

  try {
    const prompt = buildTwistPrompt(board, curveball);
    const rawJson =
      status.activeProvider === 'openai'
        ? await callOpenAIJson(prompt, 'Respond with a single valid JSON object matching the exact requested keys.')
        : await callGeminiJson(prompt);
    const parsed = GeneratedTwistPayloadSchema.parse(rawJson);
    return {
      source: status.activeProvider,
      twist: {
        id: `twist-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        curveball,
        appliedAt: new Date().toISOString(),
        ...parsed,
      },
    };
  } catch (err) {
    console.warn('[Twist generation fallback]', err instanceof Error ? err.message : err);
    return { twist: synthesizePlotTwist(board, curveball), source: 'local-synthesizer' };
  }
}
