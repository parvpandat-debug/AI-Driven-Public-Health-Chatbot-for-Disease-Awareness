import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleApiRequest } from './server/authCore.mjs';

function authApiPlugin(): Plugin {
  const attachMiddleware = (middlewares: {
    use: (fn: (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, next: () => void) => void) => void;
  }) => {
    middlewares.use((req, res, next) => {
      const url = req.url || '';
      if (!url.startsWith('/api/auth') && !url.startsWith('/api/chat')) {
        next();
        return;
      }

      handleApiRequest(req, res)
        .then((handled: boolean) => {
          if (!handled) next();
        })
        .catch((err: unknown) => {
          console.error('[AuthMiddleware] Unexpected error:', err);
          if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: false, error: 'Internal server error' }));
          }
        });
    });
  };

  return {
    name: 'health-shield-jwt-auth-api',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiKey =
    env.VITE_GEMINI_API_KEY ||
    env.GEMINI_API_KEY ||
    env.ITE_GEMINI_API_KEY ||
    env.VITE_XAI_API_KEY ||
    env.XAI_API_KEY ||
    '';
  const model =
    env.VITE_GEMINI_MODEL ||
    env.GEMINI_MODEL ||
    env.VITE_XAI_MODEL ||
    env.XAI_MODEL ||
    'gemini-2.5-flash';

  return {
    plugins: [react(), authApiPlugin()],
    define: {
      'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(apiKey),
      'import.meta.env.VITE_GEMINI_MODEL': JSON.stringify(model),
      'import.meta.env.VITE_XAI_API_KEY': JSON.stringify(apiKey),
      'import.meta.env.VITE_XAI_MODEL': JSON.stringify(model),
    },
    server: {
      proxy: {
        '/api/gemini': {
          target: 'https://generativelanguage.googleapis.com',
          changeOrigin: true,
          secure: true,
          rewrite: path => path.replace(/^\/api\/gemini/, ''),
          configure: proxy => {
            proxy.on('proxyReq', (proxyReq, req) => {
              proxyReq.setHeader('Content-Type', 'application/json');
              const authHeader = req.headers['authorization'] as string | undefined;
              const extractedKey = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : '';
              const keyToUse = apiKey || extractedKey;

              if (keyToUse && keyToUse !== 'YOUR_GEMINI_API_KEY' && !keyToUse.includes('PASTE_YOUR')) {
                proxyReq.setHeader('Authorization', `Bearer ${keyToUse}`);
                proxyReq.setHeader('x-goog-api-key', keyToUse);
              }
            });
          },
        },
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
