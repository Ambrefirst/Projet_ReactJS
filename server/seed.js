import { addDemoCatalog } from './demo-catalog.js';

export function seed() {
  const future = new Date(Date.now() + 7 * 86400000);
  const end = new Date(future.getTime() + 180 * 60000);
  const past = new Date(Date.now() - 7 * 86400000);
  const pastEnd = new Date(past.getTime() + 180 * 60000);
  const state = {
    domains: [{ id: 'd1', name: 'Informatique', children: ['Développement web', 'Intelligence artificielle', 'Data Science'] }, { id: 'd2', name: 'Management', children: ['Gestion de projets', 'Marketing digital'] }],
    trainers: [{ id: 't1', name: 'Ahmed Alami', email: 'ahmed@example.test', phone: '0600000000', qualifications: 'Formateur React', specialty: 'Développement web', status: 'approved' }],
    modules: [{ id: 'm1', title: 'Initiation à React.js', domain: 'Informatique', specialty: 'Développement web', trainerId: 't1', status: 'approved', chapters: [
      { title: 'Introduction à React', items: [{ title: 'Présentation de React', minutes: 20 }, { title: 'Premier projet', minutes: 40 }] },
      { title: 'Composants React', items: [{ title: 'Composants fonctionnels', minutes: 30 }, { title: 'Les props', minutes: 40 }, { title: 'État local', minutes: 30 }] }
    ] }],
    sessions: [
      { id: 's1', moduleId: 'm1', start: future.toISOString(), end: end.toISOString(), minutes: 180, price: 250, mode: 'both', capacity: 20, chapters: [0, 1] },
      { id: 's0', moduleId: 'm1', start: past.toISOString(), end: pastEnd.toISOString(), minutes: 180, price: 250, mode: 'onsite', capacity: 20, chapters: [0, 1] },
      { id: 'live', moduleId: 'm1', start: new Date(Date.now()-3600000).toISOString(), end: new Date(Date.now()+7200000).toISOString(), minutes: 180, price: 250, mode: 'online', capacity: 20, chapters: [0, 1] }
    ],
    registrations: [
      { id: 'r0', sessionId: 's0', name: 'Lina Exemple', email: 'lina@example.test', phone: '0600000001', mode: 'onsite' },
      { id: 'r-live', sessionId: 'live', name: 'Lina Exemple', email: 'lina@example.test', phone: '0600000001', mode: 'online' }
    ],
    ratings: [],
    quizzes: [{ id: 'q0', sessionId: 's0', questions: [
      { text: 'Quel Hook permet de gérer un état local ?', options: ['useState', 'useEffect'], correct: 0, points: 2 },
      { text: 'Comment transmettre des données à un composant enfant ?', options: ['Avec les props', 'Avec le CSS'], correct: 0, points: 1 }
    ] }],
    attempts: []
  };
  return addDemoCatalog(state);
}
