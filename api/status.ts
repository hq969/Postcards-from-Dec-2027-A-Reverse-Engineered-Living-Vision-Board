import type { IncomingMessage, ServerResponse } from 'node:http';
import { getServerStatus } from '../shared/aiService.js';

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  try {
    return sendJson(res, 200, getServerStatus());
  } catch (err) {
    console.error('[/api/status error]', err);
    return sendJson(res, 500, { error: 'Unable to read server status' });
  }
}
