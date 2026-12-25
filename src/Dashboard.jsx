import React from 'react';

export function Dashboard({data,role,trainer,registration,setRegistration,navigate}) {
  const modules=data.modules.filter(m => m.trainerId===trainer);
  const sessions=data.sessions.filter(s => modules.some(m => m.id===s.moduleId));
  const registrations=data.registrations.filter(r => sessions.some(s => s.id===r.sessionId));
  const own=data.registrations.find(r => r.id===registration);
  const learnerSession=data.sessions.find(s => s.id===own?.sessionId);
  const title=id => data.modules.find(m => m.id===id)?.title || 'Module';
  const format=d => new Date(d).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'});
  const upcoming=sessions.filter(s => Date.parse(s.end)>Date.now()).sort((a,b) => Date.parse(a.start)-Date.parse(b.start));
  const metric=(label,value,page) => <button className="metric" key={label} onClick={() => navigate(role,page)}><strong>{value}</strong><span>{label}</span></button>;
  return <>
    <h1>Tableau de bord</h1>
    {role==='admin' && <>
      <div className="metrics">
        {metric('Formateurs à valider',data.trainers.filter(t => t.status==='pending').length,'reviews')}
        {metric('Contenus à valider',data.modules.filter(m => m.status==='pending').length,'reviews')}
        {metric('Domaines',data.domains.length,'domains')}
      </div>
      <h2>Statistiques générales</h2><p>{data.trainers.length} formateurs · {data.modules.length} modules · {data.sessions.length} séances · {data.registrations.length} inscriptions</p>
    </>}
    {role==='trainer' && <>
      <div className="metrics">
        {metric('Mes modules',modules.length,'modules')}
        {metric('Mes séances',sessions.length,'sessions')}
        {metric('Inscriptions',registrations.length,'presence')}
        {metric('Résultats QCM',data.attempts.filter(a => data.quizzes.some(q => q.id===a.quizId && sessions.some(s => s.id===q.sessionId))).length,'quizzes')}
      </div>
      <h2>Mes prochaines séances</h2>{upcoming.map(s => <p key={s.id}>{title(s.moduleId)} · {format(s.start)}</p>)}
      {!upcoming.length && <p>Aucune séance prévue.</p>}
      <h2>Liste des inscrits</h2>{sessions.map(s => <details className="detail" key={s.id}>
        <summary>{title(s.moduleId)} · {format(s.start)}</summary>
        {registrations.filter(r => r.sessionId===s.id).map(r => <p key={r.id}>{r.name} · {r.mode==='online'?'À distance':'Présentiel'}</p>)}
        {!registrations.some(r => r.sessionId===s.id) && <p>Aucun inscrit.</p>}
      </details>)}
      <h2>Historique des séances</h2>{sessions.filter(s => Date.parse(s.end)<=Date.now()).map(s => <p key={s.id}>{title(s.moduleId)} · {format(s.start)}</p>)}
    </>}
    {role==='learner' && <>
      <label>Profil de démonstration<select value={registration} onChange={e => setRegistration(e.target.value)}><option value="">Choisir une inscription</option>{data.registrations.map(r => <option key={r.id} value={r.id}>{r.name} · {r.email}</option>)}</select></label>
      <div className="metrics">
        {metric('Mes inscriptions',data.registrations.filter(r => own && r.email===own.email).length,'learning')}
        {metric('Mes résultats QCM',data.attempts.filter(a => data.registrations.some(r => own && r.email===own.email && r.id===a.registrationId)).length,'learning')}
        {metric('Mes évaluations',data.ratings.filter(a => data.registrations.some(r => own && r.email===own.email && r.id===a.registrationId)).length,'learning')}
      </div>
      {learnerSession && <p>{title(learnerSession.moduleId)} · {format(learnerSession.start)}</p>}
    </>}
  </>;
}
