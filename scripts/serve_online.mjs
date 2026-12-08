// Servidor de desarrollo de las salas privadas. Requiere Node 24.
import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import { handleRoom } from '../supabase/functions/partidas/api.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const db = new DatabaseSync(process.env.AJEDREX_ROOMS_DB || join(tmpdir(), 'ajedrex-rooms.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, data TEXT NOT NULL, revision INTEGER NOT NULL)');
const insert = db.prepare('INSERT OR IGNORE INTO rooms VALUES (?, ?, 0)');
const read = db.prepare('SELECT data FROM rooms WHERE id = ?');
const change = db.prepare('UPDATE rooms SET data = ?, revision = ? WHERE id = ? AND revision = ?');
const store = {
  create(room) { insert.run(room.id, JSON.stringify(room)); },
  get(id) { return JSON.parse(read.get(id)?.data || 'null'); },
  update(id, version, patch) {
    const room = { ...this.get(id), ...patch };
    return change.run(JSON.stringify(room), patch.revision, id, version).changes ? room : null;
  },
};
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.webp': 'image/webp', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path === '/api/partidas' && req.method === 'POST') {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 2048) { res.writeHead(413).end(); return; }
        chunks.push(chunk);
      }
      const request = new Request('http://localhost/api/partidas', { method: 'POST', body: Buffer.concat(chunks) });
      const result = await handleRoom(request, store);
      res.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text());
      return;
    }
    if (req.method !== 'GET') { res.writeHead(405).end(); return; }
    if (path === '/data/online.json') {
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ endpoint: '/api/partidas' }));
      return;
    }
    const file = await realpath(join(root, path === '/' ? 'index.html' : path));
    if (!file.startsWith(root + sep)) { res.writeHead(404).end(); return; }
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(bytes);
  } catch { res.writeHead(404).end(); }
}).listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log('Servidor de Ajedrex listo.'));
