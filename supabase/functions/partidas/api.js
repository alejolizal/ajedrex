// El servidor usa las mismas reglas de ajedrez que el tablero de Ajedrex.
import { Game } from '../../../dist/engine.js';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Cache-Control': 'no-store',
};
function reply(status, data) {
  return Response.json(data, { status, headers: cors });
}
async function digest(secret) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}
function snapshot(room, side) {
  return reply(200, { side, joined: Boolean(room.black_key), moves: room.moves, revision: room.revision });
}

export async function handleRoom(request, store) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') return reply(405, { error: 'Usa POST.' });
  let input;
  try {
    const raw = await request.text();
    if (raw.length > 2048) return reply(413, { error: 'Solicitud demasiado larga.' });
    input = JSON.parse(raw);
  } catch { return reply(400, { error: 'Solicitud inválida.' }); }
  if (!uuid.test(input?.id) || !uuid.test(input?.token)) return reply(400, { error: 'Sala o sesión inválida.' });
  const { id, token, invite, action, move, revision } = input;
  const key = await digest(token);
  try {
    if (action === 'create') {
      if (!uuid.test(invite) || invite === token) return reply(400, { error: 'Invitación inválida.' });
      await store.create({ id, white_key: key, invite_key: await digest(invite), black_key: null, moves: [], revision: 0 });
    }
    const room = await store.get(id);
    if (!room) return reply(404, { error: 'Esta sala no está disponible.' });
    const side = key === room.white_key ? 'w' : key === room.black_key ? 'b' : null;
    if (action === 'join' && !side) {
      if (!uuid.test(invite) || key === room.invite_key || await digest(invite) !== room.invite_key)
        return reply(403, { error: 'La invitación no es válida.' });
      if (room.black_key) return reply(403, { error: 'La plaza de negras ya está ocupada.' });
      const joined = await store.update(id, room.revision, { black_key: key, revision: room.revision + 1 });
      if (joined) return snapshot(joined, 'b');
      const current = await store.get(id);
      if (current?.black_key === key) return snapshot(current, 'b');
      return reply(409, { error: 'La plaza acaba de ocuparse.' });
    }
    if (!side) return reply(403, { error: 'Este navegador no tiene una plaza en la partida.' });
    if (['read', 'join', 'create'].includes(action)) return snapshot(room, side);
    if (action !== 'move') return reply(400, { error: 'Acción desconocida.' });
    if (!room.black_key || room.revision !== revision)
      return reply(409, { error: 'Actualizando la posición de la partida.' });
    if (typeof move !== 'string' || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move))
      return reply(400, { error: 'Jugada inválida.' });
    const game = new Game();
    for (const ply of room.moves) {
      if (!game.play(ply)) throw Error('Historial inválido');
    }
    if (game.turn() !== side || !game.play(move))
      return reply(409, { error: 'La jugada no corresponde a este turno o posición.' });
    const updated = await store.update(id, revision, { moves: [...room.moves, move], revision: revision + 1 });
    return updated ? snapshot(updated, side) : reply(409, { error: 'La posición ha cambiado.' });
  } catch { return reply(503, { error: 'El servicio de partidas no está disponible. Inténtalo de nuevo.' }); }
}
