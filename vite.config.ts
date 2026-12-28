import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

function localApiPlugin(mode: string): Plugin {
  return {
    name: 'postcards-local-api',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (!process.env[k]) {
          process.env[k] = v;
        }
      }

      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url ?? '').split('?')[0];
        if (!urlPath.startsWith('/api/')) {
          return next();
        }

        try {
          const { getServerStatus, generateBoardWithAI, generateTwistWithAI } = await server.ssrLoadModule(
            '/shared/aiService.ts'
          );
          const { BoardInputSchema, TwistRequestSchema } = await server.ssrLoadModule('/shared/types.ts');

          if (urlPath === '/api/status' && req.method === 'GET') {
            return sendJson(res, 200, getServerStatus());
          }

          if (urlPath === '/api/generate' && req.method === 'POST') {
            const raw = await readBody(req);
            const parsed = BoardInputSchema.safeParse(JSON.parse(raw || '{}'));
            if (!parsed.success) {
              return sendJson(res, 400, {
                error: 'Please complete all required fields.',
                details: parsed.error.flatten().fieldErrors,
              });
            }
            const board = await generateBoardWithAI(parsed.data);
            return sendJson(res, 200, { board, remaining: 99 });
          }

          if (urlPath === '/api/twist' && req.method === 'POST') {
            const raw = await readBody(req);
            const parsed = TwistRequestSchema.safeParse(JSON.parse(raw || '{}'));
            if (!parsed.success) {
              return sendJson(res, 400, { error: 'Invalid twist payload.' });
            }
            const result = await generateTwistWithAI(parsed.data.board, parsed.data.curveball);
            return sendJson(res, 200, result);
          }

          return sendJson(res, 404, { error: 'API route not found' });
        } catch (err) {
          console.error('[localApiPlugin]', err);
          return sendJson(res, 500, { error: 'Local API handler error' });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localApiPlugin(mode)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    open: false,
  },
}));
