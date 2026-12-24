// Sert Sillage depuis votre ordinateur : la page, votre IA locale et votre espace chiffré.
// Avec Tailscale Serve, votre téléphone voit la même chose que votre Mac.
import http from 'node:http';
import { createHash } from 'node:crypto';
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const PORT = Number(process.env.PORT) || 4747;
const DATA = process.env.SILLAGE_DATA || join(homedir(), '.sillage');
const VAULT = join(DATA, 'coffre.json');
const PAGE = new URL('./index.html', import.meta.url);
const OLLAMA = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';
const LOCAL = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);
const AI = new Set(['GET /api/tags', 'POST /api/chat', 'POST /api/generate']);

// Sur ce Mac, ou depuis un de vos appareils via Tailscale. Tailscale ajoute l'identité
// de la personne connectée ; sans elle (accès public « Funnel »), on refuse.
function allowed(req) {
  const host = (req.headers.host || '').replace(/:443$/, '');
  const viaTailscale = 'x-forwarded-for' in req.headers || host.endsWith('.ts.net');
  if (!LOCAL.has(host) && !host.endsWith('.ts.net')) return false;
  return !viaTailscale || Boolean(req.headers['tailscale-user-login']);
}

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(body));
};

async function body(req, limit) {
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > limit) throw Object.assign(new Error('trop volumineux'), { status: 413 });
    parts.push(part);
  }
  return Buffer.concat(parts).toString('utf8');
}

/* ---------- le coffre : déjà chiffré par la page, le serveur ne peut pas le lire ---------- */
const revision = text => text ? createHash('sha256').update(text).digest('hex').slice(0, 20) : '';
const current = async () => {
  try { return await readFile(VAULT, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
};
const sealed = text => {
  try { const v = JSON.parse(text); return v.v === 1 && [v.salt, v.iv, v.data].every(x => typeof x === 'string'); } catch (e) { return false; }
};

let queue = Promise.resolve(); // une écriture à la fois
const inTurn = job => { const next = queue.then(job); queue = next.catch(() => {}); return next; };

async function coffre(req, res, path) {
  if (req.method === 'GET') {
    const text = await current();
    return send(res, 200, path === '/coffre/rev' ? { rev: revision(text) } : { rev: revision(text), coffre: text });
  }
  if (req.method === 'PUT' && path === '/coffre') {
    const { base, coffre: next } = JSON.parse(await body(req, 20e6));
    if (!sealed(next)) return send(res, 400, { erreur: 'coffre illisible' });
    return inTurn(async () => {
      const text = await current();
      if (base !== revision(text)) return send(res, 409, { rev: revision(text), coffre: text });
      await mkdir(DATA, { recursive: true, mode: 0o700 });
      await writeFile(VAULT + '.tmp', next, { mode: 0o600 });
      await rename(VAULT + '.tmp', VAULT);
      send(res, 200, { rev: revision(next) });
    });
  }
  // effacer = mettre de côté : rien n'est détruit par la page
  if (req.method === 'DELETE' && path === '/coffre') {
    return inTurn(async () => {
      if (await current() !== null) await rename(VAULT, join(DATA, `coffre-efface-${Date.now()}.json`));
      send(res, 200, { rev: '' });
    });
  }
  send(res, 405, {});
}

/* ---------- l'IA : relayée vers Ollama, qui reste fermé au réseau ---------- */
async function ai(req, res, path) {
  if (!AI.has(`${req.method} ${path}`)) return send(res, 404, {});
  const payload = req.method === 'POST' ? await body(req, 2e6) : undefined;
  const stop = new AbortController();
  res.on('close', () => stop.abort()); // question annulée : le modèle s'arrête
  try {
    const answer = await fetch(OLLAMA + path, { method: req.method, body: payload, signal: stop.signal });
    const text = await answer.text();
    res.writeHead(answer.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(text);
  } catch (e) {
    if (!res.destroyed) send(res, 502, { erreur: 'Ollama est injoignable' });
  }
}

http.createServer(async (req, res) => {
  try {
    if (!allowed(req)) return res.writeHead(403).end();
    const { pathname } = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
      const page = (await readFile(PAGE, 'utf8')).replace('<head>', '<head>\n<script>window.SILLAGE_MAC = true</script>');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      return res.end(page);
    }
    // cet en-tête ne peut pas être envoyé par un autre site : le navigateur le bloque
    if (req.headers['x-sillage'] !== '1') return res.writeHead(403).end();
    if (pathname === '/coffre' || pathname === '/coffre/rev') return await coffre(req, res, pathname);
    if (pathname.startsWith('/ollama/')) return await ai(req, res, pathname.slice('/ollama'.length));
    res.writeHead(404).end();
  } catch (e) {
    if (!res.headersSent) send(res, e.status || (e instanceof SyntaxError ? 400 : 500), { erreur: 'demande refusée' });
    else res.end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Sillage : http://localhost:${PORT}\nVotre espace chiffré est rangé dans ${VAULT}`));
