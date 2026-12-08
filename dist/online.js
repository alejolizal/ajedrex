// La invitación ocupa la plaza libre. La credencial personal nunca va en el enlace.
const idPattern = '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
const roomLink = new RegExp('^#sala=(' + idPattern + ')(?:\\.(' + idPattern + '))?$');
const storageKey = id => 'ajedrex.sala.' + id;

export function onlineRooms({ asset, apply, redraw }) {
  const $ = id => document.getElementById(id);
  let current, poll, lastHash, endpoint;
  const status = text => { if ($('room-status').textContent !== text) $('room-status').textContent = text; };
  const visible = (id, value) => $(id).classList.toggle('hidden', !value);
  const refreshButton = $('refresh-room');
  const selectedRoom = () => {
    try { return localStorage.getItem('ajedrex.ultimaSala'); } catch { return null; }
  };

  function leave() {
    clearTimeout(poll);
    current = null;
    lastHash = null;
  }
  function canMove(side) {
    return current?.connected && !current.sending && current.joined && current.side === side;
  }
  function refresh() {
    if (current && !current.sending && !current.finished) update(current, current.initial);
  }
  async function service() {
    if (endpoint) return endpoint;
    const settings = await (await fetch(asset('./data/online.json'))).json();
    if (settings.endpoint) endpoint = settings.endpoint;
    else if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) endpoint = './api/partidas';
    else throw Error('El servicio de partidas aún no está configurado para esta web.');
    return endpoint;
  }
  async function update(room, action, extra = {}) {
    clearTimeout(poll);
    // Un movimiento puede coincidir con una lectura iniciada antes de enviarlo.
    const serial = ++room.request;
    let retry = true;
    try {
      const url = await service();
      if (room !== current) return;
      const response = await fetch(url, { method: 'POST', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(12000),
        body: JSON.stringify({ id: room.id, token: room.token, action,
          invite: action === 'join' || action === 'create' ? room.invite : undefined, ...extra }) });
      if (room !== current || serial !== room.request) return;
      if (!response.ok) retry = response.status >= 500 || [408, 429].includes(response.status) || (action === 'move' && response.status === 409);
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw Error('El servidor de partidas no está disponible.');
      }
      const data = await response.json();
      if (room !== current || serial !== room.request) return;
      if (!response.ok) {
        throw Error(data.error || 'No se pudo abrir la partida.');
      }
      if (!['w', 'b'].includes(data?.side) || typeof data.joined !== 'boolean' ||
          !Number.isInteger(data.revision) || !Array.isArray(data.moves)) {
        retry = false;
        throw Error('El servicio devolvió una respuesta de sala inválida.');
      }
      const changed = room.revision !== data.revision;
      const first = room.revision === undefined;
      room.revision = data.revision;
      room.side = data.side;
      room.joined = data.joined;
      room.connected = true;
      room.sending = false;
      room.initial = 'read';
      if (changed) apply(data, first);
      visible('room-invitation', room.side === 'w' && !room.joined);
      refreshButton?.classList.toggle('hidden', room.joined);
      status(room.joined ? 'Juegas con ' + (room.side === 'w' ? 'blancas.' : 'negras.') : 'Esperando al segundo jugador…');
      if (changed || room.wasOffline || action === 'move') redraw();
      room.wasOffline = false;
      retry = !room.finished;
    } catch (error) {
      if (room !== current || serial !== room.request) return;
      room.connected = false;
      room.sending = false;
      room.wasOffline = true;
      refreshButton?.classList.remove('hidden');
      const msg = error instanceof TypeError || error.name === 'TimeoutError' ? 'Conexión interrumpida.' : error.message;
      if (!endpoint) retry = false;
      status(msg + (retry ? ' Volviendo a conectar…' : ''));
      redraw();
    } finally {
      if (room === current && serial === room.request && retry) {
        poll = setTimeout(() => update(room, room.initial), room.wasOffline || document.hidden ? 5000 : 1800);
      }
    }
  }
  function credentials(id, invite, initial) {
    const seat = { id, invite, initial, token: crypto.randomUUID() };
    localStorage.setItem(storageKey(id), JSON.stringify(seat));
    localStorage.setItem('ajedrex.ultimaSala', id);
    return seat;
  }
  function connect(seat) {
    current = { ...seat, request: 0, connected: false };
    visible('join-room', false);
    if (seat.initial === 'create') {
      const link = new URL(location.protocol === 'file:' ? 'https://alejolizal.github.io/ajedrex/' : location.href);
      link.hash = 'sala=' + seat.id + '.' + seat.invite;
      $('room-link').value = link.href;
    }
    status('Conectando con la partida…');
    update(current, current.initial);
  }
  function enter(hash) {
    if (lastHash === hash) return;
    leave();
    lastHash = hash;
    visible('room-invitation', false);
    refreshButton?.classList.add('hidden');
    visible('create-room', hash === '#en-linea');
    visible('resume-room', hash === '#en-linea' && Boolean(selectedRoom()));
    visible('join-room', false);
    status('');
    if (hash === '#en-linea') {
      $('create-room').disabled = true;
      service().then(() => {
        if (lastHash === hash) $('create-room').disabled = false;
      }).catch(error => {
        if (lastHash === hash) status(error instanceof TypeError ? 'No se pudo conectar con el servicio de partidas.' : error.message);
      });
      return;
    }
    const match = roomLink.exec(hash);
    if (!match) return status('El enlace de la sala es inválido.');
    try {
      const seat = JSON.parse(localStorage.getItem(storageKey(match[1])));
      if (seat) return connect(seat);
      if (!match[2]) return status('Abre el enlace de invitación que te envió el otro jugador.');
      visible('join-room', true);
      status('Te invitaron a jugar con negras.');
    } catch { status('Habilita el almacenamiento del navegador para recuperar tu plaza.'); }
  }
  $('create-room').onclick = () => {
    try {
      const seat = credentials(crypto.randomUUID(), crypto.randomUUID(), 'create');
      location.hash = 'sala=' + seat.id;
    } catch { status('Para crear una sala, abre Ajedrex con HTTPS y permite guardar datos en este navegador.'); }
  };
  $('join-room').onclick = () => {
    const match = roomLink.exec(location.hash);
    if (!match) return;
    try { connect(credentials(match[1], match[2], 'join')); }
    catch { status('Para unirte se necesita HTTPS y almacenamiento en este navegador.'); }
  };
  $('resume-room').onclick = () => { location.hash = 'sala=' + selectedRoom(); };
  $('copy-room').onclick = async () => {
    try { await navigator.clipboard.writeText($('room-link').value); status('Invitación copiada. Envíala al otro jugador.'); }
    catch { $('room-link').select(); status('Copia el enlace seleccionado y envíalo al otro jugador.'); }
  };
  refreshButton?.addEventListener('click', refresh);
  addEventListener('online', refresh);
  addEventListener('focus', refresh);
  addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  return {
    enter, leave, canMove,
    get side() { return current?.side; },
    get joined() { return current?.joined; },
    set finished(value) { if (current) current.finished = value; },
    move(move, side) {
      if (!canMove(side)) return;
      current.sending = true;
      redraw();
      update(current, 'move', { move, revision: current.revision });
    },
  };
}
