import { handleRoom } from './api.js';

const base = Deno.env.get('SUPABASE_URL') + '/rest/v1/ajedrex_rooms';
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
async function query(path: string, method: string, data?: unknown, prefer = '') {
  const response = await fetch(base + path, {
    method,
    headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: prefer },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.ok) throw Error('Almacén de partidas no disponible');
  return response.status === 204 || prefer.includes('return=minimal') ? null : await response.json();
}
const store = {
  create: (room: { id: string }) => query('?on_conflict=id', 'POST', room, 'resolution=ignore-duplicates,return=minimal'),
  get: async (id: string) => (await query('?id=eq.' + id, 'GET'))[0],
  update: async (id: string, revision: number, patch: unknown) =>
    (await query('?id=eq.' + id + '&revision=eq.' + revision, 'PATCH', patch, 'return=representation'))[0],
};
Deno.serve(request => handleRoom(request, store));
