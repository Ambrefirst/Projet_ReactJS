export function seed() {
  const future = new Date(Date.now() + 7 * 86400000);
  const end = new Date(future.getTime() + 180 * 60000);
  return {
    domains: [{ id: 'd1', name: 'Informatique', children: ['Développement web', 'Intelligence artificielle', 'Data Science'] }, { id: 'd2', name: 'Management', children: ['Gestion de projets', 'Marketing digital'] }],
    trainers: [{ id: 't1', name: 'Ahmed Alami', email: 'ahmed@example.test', phone: '0600000000', qualifications: 'Formateur React', specialty: 'Développement web', status: 'approved' }],
    modules: [{ id: 'm1', title: 'Initiation à React.js', domain: 'Informatique', specialty: 'Développement web', trainerId: 't1', status: 'approved', chapters: [
      { title: 'Introduction à React', items: [{ title: 'Présentation de React', minutes: 20 }, { title: 'Premier projet', minutes: 40 }] },
      { title: 'Composants React', items: [{ title: 'Composants fonctionnels', minutes: 30 }, { title: 'Les props', minutes: 40 }, { title: 'État local', minutes: 30 }] }
    ] }],
    sessions: [{ id: 's1', moduleId: 'm1', start: future.toISOString(), end: end.toISOString(), minutes: 180, price: 250, mode: 'both', capacity: 20, chapters: [0, 1] }],
    registrations: [], ratings: [], quizzes: [], attempts: []
  };
}
