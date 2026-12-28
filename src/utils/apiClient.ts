import { synthesizePlotTwist, synthesizeVisionBoard } from '../../shared/synthesizer';
import type { BoardInput, PlotTwistRecord, ServerStatus, VisionBoard } from '../../shared/types';

export async function fetchServerStatus(): Promise<ServerStatus> {
  try {
    const res = await fetch('/api/status', { cache: 'no-store' });
    if (!res.ok) throw new Error('status unavailable');
    return (await res.json()) as ServerStatus;
  } catch {
    return {
      activeProvider: 'local-synthesizer',
      hasOpenAI: false,
      hasGemini: false,
      imagesEnabled: false,
      model: 'deterministic-v1',
      imageModel: 'gpt-image-1',
    };
  }
}

export async function requestGenerateBoard(input: BoardInput): Promise<VisionBoard> {
  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (res.status === 429) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(data.error || 'Hourly generation limit reached.');
    }
    if (!res.ok) {
      throw new Error('Server generation unavailable');
    }
    const data = (await res.json()) as { board: VisionBoard };
    return data.board;
  } catch (err) {
    if (err instanceof Error && err.message.includes('limit')) {
      throw err;
    }
    // Seamless offline/static-host fallback so every user gets a working 2027 issue
    const fallback = synthesizeVisionBoard(input);
    fallback.engineNote = 'Generated instantly via built-in Local Synthesizer (connect OPENAI_API_KEY on server for live OpenAI API calls).';
    return fallback;
  }
}

export async function requestPlotTwist(
  board: VisionBoard,
  curveball: string
): Promise<{ twist: PlotTwistRecord; source: VisionBoard['engineSource'] }> {
  try {
    const res = await fetch('/api/twist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ board, curveball }),
    });
    if (!res.ok) throw new Error('twist endpoint unavailable');
    return (await res.json()) as { twist: PlotTwistRecord; source: VisionBoard['engineSource'] };
  } catch {
    return {
      twist: synthesizePlotTwist(board, curveball),
      source: 'local-synthesizer',
    };
  }
}
