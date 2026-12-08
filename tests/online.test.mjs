import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleRoom } from '../supabase/functions/partidas/api.js';

function match() {
  const id = crypto.randomUUID(), invite = crypto.randomUUID();
  const white = crypto.randomUUID(), black = crypto.randomUUID();
  let room;
  const store = {
    create(row) { room ??= row; },
    get() { return structuredClone(room); },
    update(_, rev, patch) {
      if (room.revision !== rev) return null;
      room = { ...room, ...patch };
      return room;
    },
  };
  async function send(token, action, extra = {}) {
    const request = new Request('https://test.invalid', { method: 'POST', body: JSON.stringify({ id, token, action, ...extra }) });
    const res = await handleRoom(request, store);
    return { status: res.status, body: await res.json() };
  }
  return { send, white, black, invite };
}

test('la invitación solo concede una plaza y las credenciales no se publican', async () => {
  const { send, white, black, invite } = match();
  const created = await send(white, 'create', { invite });
  assert.deepEqual(created.body, { side: 'w', joined: false, moves: [], revision: 0 });
  assert.equal((await send(white, 'move', { move: 'e2e4', revision: 0 })).status, 409);
  assert.equal((await send(black, 'read')).status, 403);
  assert.equal((await send(black, 'join', { invite: crypto.randomUUID() })).status, 403);
  const claims = await Promise.all([black, crypto.randomUUID()].map(token => send(token, 'join', { invite })));
  assert.equal(claims.filter(x => x.status === 200).length, 1);
  assert.equal((await send(invite, 'read')).status, 403);
});

test('la sala confirma una vez cada turno, recupera el historial y detiene la partida en mate', async () => {
  const { send, white, black, invite } = match();
  await send(white, 'create', { invite });
  await send(black, 'join', { invite });
  assert.equal((await send(black, 'move', { move: 'e7e5', revision: 1 })).status, 409);
  assert.equal((await send(white, 'move', { move: 'e2e5', revision: 1 })).status, 409);
  const moves = ['f2f3','e7e5','g2g4','d8h4'];
  for (const [index, move] of moves.entries()) {
    const token = index % 2 ? black : white;
    const results = await Promise.all([1,2].map(() => send(token, 'move', { move, revision: index + 1 })));
    assert.deepEqual(results.map(r => r.status).sort(), [200,409]);
  }
  assert.deepEqual((await send(white, 'read')).body.moves, moves);
  assert.equal((await send(white, 'move', { move: 'e2e4', revision: 5 })).status, 409);
  assert.equal((await send(black, 'join', { invite })).body.side, 'b');
});
