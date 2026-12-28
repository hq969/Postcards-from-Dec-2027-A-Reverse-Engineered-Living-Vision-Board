import type { IncomingMessage, ServerResponse } from 'node:http';
import { generateBoardWithAI } from '../shared/aiService.js';
import { checkRateLimit } from '../shared/rateLimit.js';
import { BoardInputSchema } from '../shared/types.js';

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

async function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<unknown> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body || '{}');
    }
    return req.body;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const ipHeader = req.headers['x-forwarded-for'];
  const clientIp = Array.isArray(ipHeader)
    ? ipHeader[0]
    : (ipHeader?.split(',')[0]?.trim() ?? req.socket?.remoteAddress ?? 'local');
  const maxPerHour = Number(process.env.MAX_GENERATIONS_PER_HOUR || 12) || 12;
  const limit = checkRateLimit(`gen:${clientIp}`, maxPerHour);

  if (!limit.allowed) {
    return sendJson(res, 429, {
      error: 'Hourly live generation limit reached. Explore a Demo Issue or try again soon.',
    });
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'Invalid JSON request body.' });
  }

  const parsed = BoardInputSchema.safeParse(body);
  if (!parsed.success) {
    return sendJson(res, 400, {
      error: 'Please complete all required fields.',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const board = await generateBoardWithAI(parsed.data);
    return sendJson(res, 200, { board, remaining: limit.remaining });
  } catch (err) {
    console.error('[/api/generate error]', err);
    return sendJson(res, 500, { error: 'Unable to generate your 2027 issue right now.' });
  }
}
