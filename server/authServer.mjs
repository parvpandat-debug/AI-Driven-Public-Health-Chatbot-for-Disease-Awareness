import http from 'node:http';
import { handleApiRequest, loadDotEnv } from './authCore.mjs';

loadDotEnv();

const port = Number(process.env.AUTH_PORT || 8788);

const server = http.createServer(async (req, res) => {
  const handled = await handleApiRequest(req, res);
  if (!handled) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'Not found' }));
  }
});

server.listen(port, () => {
  console.log(`Health Shield JWT Auth server running at http://localhost:${port}`);
  console.log('Endpoints:');
  console.log('  GET  /api/auth/health');
  console.log('  POST /api/auth/register');
  console.log('  POST /api/auth/login');
  console.log('  POST /api/auth/refresh');
  console.log('  POST /api/auth/logout');
  console.log('  GET  /api/auth/me');
  console.log('  POST /api/chat');
});
