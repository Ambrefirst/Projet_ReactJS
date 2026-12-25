import React from 'react';
import { Icon } from './Icons.jsx';

export function Dashboard({data,role,trainer,registration,setRegistration,navigate}) {
  const modules=data.modules.filter(m => m.trainerId===trainer);
  const sessions=data.sessions.filter(s => modules.some(m => m.id===s.moduleId));
  const registrations=data.registrations.filter(r => sessions.some(s => s.id===r.sessionId));
  const own=data.learners.find(r => r.id===registration);
  const ownRegistrations=data.registrations.filter(r => own && r.email===own.email);
  const learnerSession=data.sessions.find(s => s.id===ownRegistrations[0]?.sessionId);
  const title=id => data.modules.find(m => m.id===id)?.title || 'Module';
  const format=d => new Date(d).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'});
  const upcoming=sessions.filter(s => Date.parse(s.end)>Date.now()).sort((a,b) => Date.parse(a.start)-Date.parse(b.start));
  const metric=(label,value,page) => <button className="metric" key={label} onClick={() => navigate(role,page)}>
    <span className="metric-icon"><Icon name={{reviews:'check',domains:'layers',modules:'book',sessions:'calendar',presence:'users',quizzes:'chart',learning:'graduation'}[page]}/></span>
    <strong>{value}</strong><span>{label}</span>
  </button>;
  const sessionRow=s => <div className="schedule-row" key={s.id}>
    <span className="date-tile"><strong>{new Date(s.start).getDate()}</strong><small>{new Date(s.start).toLocaleDateString('fr-FR',{month:'short'})}</small></span>
    <div><strong>{title(s.moduleId)}</strong><p>{format(s.start)} · {s.mode==='online'?'À distance':s.mode==='onsite'?'Présentiel':'Hybride'}</p></div>
    <Icon name="calendar" size={18}/>
  </div>;
  return <>
    <div className="dashboard-heading"><div className="section-kicker">ESPACE {role==='admin'?'ADMINISTRATION':role==='trainer'?'FORMATEUR':'APPRENANT'}</div>
      <h1>Tableau de bord</h1><p>Retrouvez vos informations et activités en un coup d’œil.</p></div>
    {role==='admin' && <>
      <div className="metrics">
        {metric('Formateurs à valider',data.trainers.filter(t => t.status==='pending').length,'reviews')}
        {metric('Contenus à valider',data.modules.filter(m => m.status==='pending').length,'reviews')}
        {metric('Domaines',data.domains.length,'domains')}
      </div>
      <section className="dashboard-panel"><h2>Statistiques générales</h2><p>{data.trainers.length} formateurs · {data.modules.length} modules · {data.sessions.length} séances · {data.registrations.length} inscriptions</p></section>
    </>}
    {role==='trainer' && <>
      <div className="metrics">
        {metric('Mes modules',modules.length,'modules')}
        {metric('Mes séances',sessions.length,'sessions')}
        {metric('Inscriptions',registrations.length,'presence')}
        {metric('Résultats QCM',data.attempts.filter(a => data.quizzes.some(q => q.id===a.quizId && sessions.some(s => s.id===q.sessionId))).length,'quizzes')}
      </div>
      <section className="dashboard-panel"><div className="section-heading"><h2>Mes prochaines séances</h2><button className="secondary" onClick={() => navigate(role,'sessions')}>Voir les séances <Icon name="arrow" size={16}/></button></div>
      {upcoming.map(sessionRow)}{!upcoming.length && <p>Aucune séance prévue.</p>}</section>
      <section className="dashboard-panel"><h2>Liste des inscrits</h2>{sessions.map(s => <details className="detail" key={s.id}>
        <summary>{title(s.moduleId)} · {format(s.start)}</summary>
        {registrations.filter(r => r.sessionId===s.id).map(r => <p key={r.id}>{r.name} · {r.mode==='online'?'À distance':'Présentiel'}</p>)}
        {!registrations.some(r => r.sessionId===s.id) && <p>Aucun inscrit.</p>}
      </details>)}</section>
      <section className="dashboard-panel"><h2>Historique des séances</h2>{sessions.filter(s => Date.parse(s.end)<=Date.now()).map(sessionRow)}</section>
    </>}
    {role==='learner' && <>
      <label>Profil de démonstration<select value={registration} onChange={e => setRegistration(e.target.value)}><option value="">Choisir un profil</option>{data.learners.map(r => <option key={r.id} value={r.id}>{r.name} · {r.email}</option>)}</select></label>
      <div className="metrics">
        {metric('Mes inscriptions',ownRegistrations.length,'learning')}
        {metric('Mes résultats QCM',data.attempts.filter(a => ownRegistrations.some(r => r.id===a.registrationId)).length,'learning')}
        {metric('Mes évaluations',data.ratings.filter(a => ownRegistrations.some(r => r.id===a.registrationId)).length,'learning')}
      </div>
      {learnerSession && <section className="dashboard-panel"><h2>Mes séances</h2>{data.sessions.filter(s => ownRegistrations.some(r => r.sessionId===s.id)).map(sessionRow)}</section>}
    </>}
  </>;
}
