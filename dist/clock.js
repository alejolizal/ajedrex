// Los saldos se guardan al terminar cada turno. La marca de tiempo permite
// reconstruir el reloj aunque el navegador suspenda la pestaña.
export const durations = [3, 5, 10];

export function newClock(minutes, now = Date.now()) {
  if (!durations.includes(minutes)) return null;
  return { minutes, w: minutes * 60000, b: minutes * 60000, since: now };
}

export function validClock(clock) {
  return durations.includes(clock?.minutes) &&
    [clock.w, clock.b].every(ms => Number.isFinite(ms) && ms >= 0 && ms <= clock.minutes * 60000) &&
    (clock.since === null || Number.isFinite(clock.since));
}

export function timeLeft(clock, side, active, now = Date.now()) {
  const elapsed = side === active && clock.since !== null ? Math.max(0, now - clock.since) : 0;
  return Math.max(0, clock[side] - elapsed);
}

export function clockLabel(ms) {
  const seconds = Math.ceil(ms / 1000);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
