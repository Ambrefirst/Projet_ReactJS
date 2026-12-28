import { enroll, rate, score } from './logic.js';
import { startCheck, confirmCheck, markOnsite, participated } from './attendance.js';
import { createLearner, updateLearner } from './profiles.js';

export function executeAction(state, action, b) {
  switch (action) {
    case 'contact': {
      if (!b.name?.trim() || !b.email?.trim() || !b.message?.trim()) throw Error('Tous les champs sont requis');
      state.contacts ||= [];
      state.contacts.push({id:crypto.randomUUID(),name:b.name.trim(),email:b.email.trim(),message:b.message.trim(),date:new Date().toISOString()});
      break;
    }
    case 'domain': {
      const name=String(b.name || '').trim();
      const children=[...new Set(String(b.children || '').split(',').map(x => x.trim()).filter(Boolean))];
      if (!name || !children.length) throw Error('Nom et sous-domaines requis');
      if (state.domains.some(d => d.id!==b.id && d.name.toLocaleLowerCase('fr')===name.toLocaleLowerCase('fr'))) throw Error('Ce domaine existe déjà');
      if (b.id) {
        const d=state.domains.find(x => x.id===b.id);
        if (!d) throw Error('Domaine inconnu');
        const modules=state.modules.filter(m => m.domain===d.name);
        if (modules.some(m => !children.includes(m.specialty))) throw Error('Un sous-domaine est utilisé par un module');
        for (const m of modules) m.domain=name;
        d.name=name;
        d.children=children;
      } else state.domains.push({id:crypto.randomUUID(),name,children});
      break;
    }
    case 'trainer': {
      if (!b.name?.trim() || !b.email?.trim() || !b.phone?.trim() || !b.qualifications?.trim() || !b.specialty?.trim()) throw Error('Tous les champs sont requis');
      if (state.trainers.some(t => t.email.toLowerCase() === b.email.trim().toLowerCase())) throw Error('E-mail déjà utilisé');
      state.trainers.push({ ...b, id: crypto.randomUUID(), status: 'pending' });
      break;
    }
    case 'trainer-review': {
      const t = state.trainers.find(x => x.id === b.id);
      if (!t) throw Error('Formateur inconnu');
      t.status = b.approve ? 'approved' : 'rejected';
      break;
    }
    case 'learner-create': return createLearner(state,b);
    case 'profile-update': {
      if (!b.name?.trim() || !b.phone?.trim()) throw Error('Nom et téléphone requis');
      if (b.kind === 'trainer') {
        const trainer = state.trainers.find(t => t.id === b.id);
        if (!trainer) throw Error('Profil inconnu');
        trainer.name = b.name.trim();
        trainer.phone = b.phone.trim();
        if (typeof b.qualifications==='string') trainer.qualifications=b.qualifications.trim();
        if (typeof b.specialty==='string') trainer.specialty=b.specialty.trim();
        if (typeof b.photo==='string' && b.photo.startsWith('data:image/') && b.photo.length<1500000) trainer.photo=b.photo;
      } else if (b.kind === 'learner') {
        updateLearner(state,b.id,b.name.trim(),b.phone.trim());
      } else throw Error('Type de profil inconnu');
      break;
    }
    case 'module': {
      const trainer = state.trainers.find(t => t.id === b.trainerId && t.status === 'approved');
      const domain = state.domains.find(d => d.name === b.domain && d.children.includes(b.specialty));
      if (!trainer || !domain || !b.title?.trim() || !b.description?.trim() || !Array.isArray(b.chapters) || !b.chapters.length ||
        b.chapters.some(c => !c.title?.trim() || !c.items?.length || c.items.some(i => !i.title?.trim() || !Number.isFinite(Number(i.minutes)) || Number(i.minutes) <= 0))) throw Error('Module incomplet');
      const existing = state.modules.find(m => m.id === b.id);
      if (existing) {
        for (const session of state.sessions.filter(s => s.moduleId===existing.id)) {
          session.chapterSnapshot ||= structuredClone(existing.chapters);
        }
      }
      const module = { id: existing?.id || crypto.randomUUID(), title: b.title.trim(), description: String(b.description || '').trim(), trainerId: b.trainerId, domain: b.domain, specialty: b.specialty, chapters: b.chapters, image:b.image || existing?.image || '', status: 'pending', reason: '', history:[...(existing?.history || []),{date:new Date().toISOString(),label:existing?'Module modifié':'Module créé'}] };
      if (existing) Object.assign(existing, module);
      else state.modules.push(module);
      break;
    }
    case 'module-review': {
      const m = state.modules.find(x => x.id === b.id);
      if (!m || !b.approve && !b.reason?.trim()) throw Error('Motif de refus requis');
      m.status = b.approve ? 'approved' : 'rejected';
      m.reason = b.approve ? '' : b.reason;
      (m.history ||= []).push({date:new Date().toISOString(),label:b.approve?'Module validé':'Module refusé',reason:m.reason});
      break;
    }
    case 'session': {
      const m = state.modules.find(x => x.id === b.moduleId && x.status === 'approved');
      const start = Date.parse(b.start), minutes = Number(b.minutes), capacity = Number(b.capacity), price = Number(b.price);
      if (!m || !Number.isFinite(start) || minutes <= 0 || !Number.isFinite(minutes) || !Number.isInteger(capacity) || capacity < 1 || !Number.isFinite(price) || price < 0 || !['both','onsite','online'].includes(b.mode) || !b.chapters?.length || b.chapters.some(i => !m.chapters[i])) throw Error('Séance invalide');
      if (!Array.isArray(b.elements) || !b.elements.length || b.elements.some(e => !m.chapters[e.chapter]?.items[e.item])) throw Error('Éléments invalides');
      state.sessions.push({ id: crypto.randomUUID(), moduleId: m.id, start: new Date(start).toISOString(), end: new Date(start + minutes * 60000).toISOString(), minutes, capacity, price, mode: b.mode, chapters: b.chapters, elements: b.elements, chapterSnapshot:structuredClone(m.chapters) });
      break;
    }
    case 'enroll': return enroll(state, b.sessionId, b, b.mode);
    case 'presence-start': return startCheck(state, b.sessionId, b.trainerId, Date.now(), Number(b.seconds || 30));
    case 'presence-confirm': confirmCheck(state, b.roundId, b.registrationId); break;
    case 'presence-onsite': markOnsite(state, b.registrationId, b.trainerId); break;
    case 'rate':
      if (!participated(state, b.registrationId)) throw Error('Participation non confirmée');
      rate(state, b.registrationId, b.stars, b.comment); break;
    case 'quiz': {
      if (!state.sessions.some(s => s.id === b.sessionId) || !b.questions?.length || b.questions.some(q => !q.text?.trim() || q.options?.length < 2 || q.options.some(o => !o.trim()) || !Number.isInteger(q.correct) || !q.options[q.correct] || !Number.isFinite(Number(q.points)) || Number(q.points) <= 0)) throw Error('QCM incomplet');
      state.quizzes.push({ id: crypto.randomUUID(), sessionId: b.sessionId, questions: b.questions });
      break;
    }
    case 'attempt': {
      const q = state.quizzes.find(x => x.id === b.quizId);
      const r = state.registrations.find(x => x.id === b.registrationId && x.sessionId === q?.sessionId);
      if (!q || !r || state.attempts.some(a => a.quizId === q.id && a.registrationId === r.id)) throw Error('Tentative indisponible');
      if (!Array.isArray(b.answers) || q.questions.some((question, i) => !Number.isInteger(b.answers[i]) || !question.options[b.answers[i]])) throw Error('Réponses incomplètes');
      const attempt = { id: crypto.randomUUID(), quizId: q.id, registrationId: r.id, score: score(q.questions, b.answers), max: q.questions.reduce((n, x) => n + Number(x.points), 0) };
      state.attempts.push(attempt); return attempt;
    }
    default: throw Error('Action inconnue');
  }
  return { ok: true };
}
