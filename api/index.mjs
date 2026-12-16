import { handleApiRequest } from '../server/authCore.mjs';

function resolveRoutePath(req) {
  const queryRoute = req.query?.route;
  if (typeof queryRoute === 'string' && queryRoute.startsWith('/api/')) {
    return queryRoute.split('?')[0];
  }
  if (Array.isArray(queryRoute) && typeof queryRoute[0] === 'string' && queryRoute[0].startsWith('/api/')) {
    return queryRoute[0].split('?')[0];
  }

  try {
    const parsed = new URL(req.url || '/', 'http://localhost');
    const paramRoute = parsed.searchParams.get('route');
    if (paramRoute && paramRoute.startsWith('/api/')) {
      return paramRoute.split('?')[0];
    }
    return parsed.pathname;
  } catch {
    return (req.url || '/').split('?')[0];
  }
}

export default async function handler(req, res) {
  const routePath = resolveRoutePath(req);
  const handled = await handleApiRequest(req, res, routePath);
  if (!handled && !res.headersSent) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'API route not found.' }));
  }
}
