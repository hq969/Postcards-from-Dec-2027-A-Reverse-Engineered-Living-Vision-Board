import type { IncomingMessage, ServerResponse } from 'node:http';
import { generateTwistWithAI } from '../shared/aiService.js';
import { checkRateLimit } from '../shared/rateLimit.js';
import { TwistRequestSchema } from '../shared/types.js';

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
  const limit = checkRateLimit(`twist:${clientIp}`, 30);

  if (!limit.allowed) {
    return sendJson(res, 429, { error: 'Too many Plot Twists right now—take a breath and try again shortly.' });
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'Invalid JSON request body.' });
  }

  const parsed = TwistRequestSchema.safeParse(body);
  if (!parsed.success) {
    return sendJson(res, 400, { error: 'Invalid twist payload.' });
  }

  try {
    const result = await generateTwistWithAI(parsed.data.board, parsed.data.curveball);
    return sendJson(res, 200, result);
  } catch (err) {
    console.error('[/api/twist error]', err);
    return sendJson(res, 500, { error: 'Unable to simulate that curveball right now.' });
  }
}
