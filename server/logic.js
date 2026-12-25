import { learnerProfiles } from './profiles.js';

export const duration = module => module.chapters.reduce((sum, chapter) =>
  sum + chapter.items.reduce((n, item) => n + Number(item.minutes), 0), 0);

export function enroll(state, sessionId, person, mode) {
  const session = state.sessions.find(s => s.id === sessionId);
  if (!session || !state.modules.some(m => m.id === session.moduleId && m.status === 'approved')) throw Error('Séance indisponible');
  if (Date.parse(session.end) <= Date.now()) throw Error('Séance terminée');
  if (!person.name?.trim() || !person.email?.trim() || !person.phone?.trim()) throw Error('Coordonnées requises');
  if (mode !== 'both' && session.mode !== 'both' && mode !== session.mode || !['online','onsite'].includes(mode)) throw Error('Mode invalide');
  const email = person.email.trim().toLowerCase();
  const registrations = state.registrations.filter(r => r.sessionId === sessionId);
  if (registrations.some(r => r.email === email)) throw Error('Inscription déjà existante');
  if (registrations.length >= session.capacity) throw Error('Séance complète');
  const profile = learnerProfiles(state).find(p => p.email===email);
  const registration = { id: crypto.randomUUID(), sessionId, name: profile?.name || person.name.trim(), email, phone: profile?.phone || person.phone, mode };
  state.registrations.push(registration);
  return registration;
}

export function rate(state, registrationId, stars, comment, now = Date.now()) {
  const registration = state.registrations.find(r => r.id === registrationId);
  const session = state.sessions.find(s => s.id === registration?.sessionId);
  if (!session || Date.parse(session.end) > now) throw Error('Séance non terminée');
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw Error('Note invalide');
  if (state.ratings.some(r => r.registrationId === registrationId)) throw Error('Séance déjà évaluée');
  state.ratings.push({ registrationId, sessionId: session.id, stars, comment: String(comment || '') });
}

export function score(questions, answers) {
  return questions.reduce((total, q, i) => total + (answers[i] === q.correct ? Number(q.points) : 0), 0);
}
