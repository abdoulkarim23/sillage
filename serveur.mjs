// Sert Sillage sur votre ordinateur. La page parle ensuite directement à Ollama (localhost:11434).
import http from 'node:http';
import { readFile } from 'node:fs/promises';

const PORT = Number(process.env.PORT) || 4747;
const PAGE = new URL('./index.html', import.meta.url);
const HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (!HOSTS.has(req.headers.host)) return res.writeHead(403).end();
  if (req.method !== 'GET' || (pathname !== '/' && pathname !== '/index.html')) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(await readFile(PAGE));
}).listen(PORT, '127.0.0.1', () => console.log(`Sillage : http://localhost:${PORT}`));
