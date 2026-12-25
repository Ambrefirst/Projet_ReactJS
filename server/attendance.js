export function startCheck(state, sessionId, trainerId, now = Date.now(), seconds = 30) {
  const session = state.sessions.find(s => s.id === sessionId);
  const module = state.modules.find(m => m.id === session?.moduleId);
  if (!session || module?.trainerId !== trainerId || session.mode === 'onsite') throw Error('Séance à distance indisponible');
  if (now < Date.parse(session.start) || now >= Date.parse(session.end)) throw Error('La séance doit être en cours');
  if (!Number.isInteger(seconds) || seconds < 10 || seconds > 120) throw Error('Délai invalide');
  state.attendanceRounds ??= [];
  if (state.attendanceRounds.some(r => r.sessionId === sessionId && Date.parse(r.deadline) > now)) throw Error('Vérification déjà en cours');
  const registrationIds = state.registrations.filter(r => r.sessionId === sessionId && r.mode === 'online').map(r => r.id);
  const round = { id: crypto.randomUUID(), sessionId, started: new Date(now).toISOString(), deadline: new Date(Math.min(now + seconds * 1000, Date.parse(session.end))).toISOString(), registrationIds, responses: {} };
  state.attendanceRounds.push(round);
  return round;
}

export function confirmCheck(state, roundId, registrationId, now = Date.now()) {
  const round = state.attendanceRounds?.find(r => r.id === roundId);
  if (!round || !round.registrationIds.includes(registrationId) || now >= Date.parse(round.deadline) || now < Date.parse(round.started)) throw Error('Vérification expirée ou indisponible');
  if (round.responses[registrationId]) throw Error('Présence déjà confirmée');
  round.responses[registrationId] = new Date(now).toISOString();
}

export function markOnsite(state, registrationId, trainerId, now = Date.now()) {
  const registration = state.registrations.find(r => r.id === registrationId && r.mode === 'onsite');
  const session = state.sessions.find(s => s.id === registration?.sessionId);
  const module = state.modules.find(m => m.id === session?.moduleId);
  if (!session || module?.trainerId !== trainerId || now < Date.parse(session.start)) throw Error('Présence indisponible');
  state.onsiteAttendance ??= [];
  if (!state.onsiteAttendance.includes(registrationId)) state.onsiteAttendance.push(registrationId);
}

export function participated(state, registrationId) {
  return Boolean(state.onsiteAttendance?.includes(registrationId) || state.attendanceRounds?.some(r => r.responses[registrationId]));
}
