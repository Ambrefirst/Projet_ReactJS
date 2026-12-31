import React from 'react';
import { Avatar, CourseArt } from './Artwork.jsx';
import { Icon } from './Icons.jsx';
import { ActivityChart } from './Dashboard.jsx';

export function DomainBreakdown({data,modules=data.modules}) {
  const counts=data.domains.map(d => ({name:d.name,count:modules.filter(m => m.domain===d.name && m.status==='approved').length})).filter(d => d.count);
  const total=counts.reduce((n,d) => n+d.count,0);
  const colors=['#3739d9','#7465ef','#20b981','#f3ac42','#5496dd'];
  let pos=0;
  const segments=counts.map((d,i) => {const from=pos;pos+=100*d.count/total;return colors[i%colors.length]+' '+from+'% '+pos+'%';});
  return <section className="dashboard-panel"><div className="section-kicker">RÉPARTITION</div><h2>Formations par domaine</h2>
    <div className="breakdown"><div className="donut" style={{background:total?'conic-gradient('+segments.join(',')+')':'#e8eafa'}}><strong>{total}</strong></div>
      <div>{counts.map((d,i) => <p key={d.name}><i style={{background:colors[i%colors.length]}}/> {d.name} · {d.count}</p>)}
        {!total && <p>Aucune formation publiée.</p>}</div></div></section>;
}
export function WorkspaceViews({data,role,page,trainer,registration,navigate}) {
  const modules=role==='trainer'?data.modules.filter(m => m.trainerId===trainer):data.modules;
  const sessions=data.sessions.filter(s => modules.some(m => m.id===s.moduleId));
  const own=data.learners.find(p => p.id===registration);
  const regs=data.registrations.filter(r => own && r.email===own.email);
  if (page==='statistics') return <><div className="page-heading"><div className="section-kicker">ANALYSE</div><h1>Statistiques</h1></div>
    <div className="dashboard-columns"><ActivityChart sessions={sessions}/><DomainBreakdown data={data} modules={modules}/></div></>;
  if (role==='admin' && page==='users') return <><div className="page-heading"><h1>Utilisateurs</h1><p>Profils du centre de formation.</p></div>
    <div className="people-grid">{[...data.learners.map(p => ({...p,kind:'Apprenant'})),...data.trainers.map(p => ({...p,kind:'Formateur'}))].map(p =>
      <article className="panel person-card" key={p.kind+p.id}><Avatar person={p} size={55}/><h2>{p.name}</h2><span className="tag">{p.kind}</span><p>{p.email}</p></article>)}</div>
    <h2>Messages de contact</h2>{(data.contacts || []).map(c => <article className="panel" key={c.id}><strong>{c.name} · {c.email}</strong><p>{c.message}</p></article>)}
    {!data.contacts?.length && <p>Aucun message reçu.</p>}</>;
  if (role==='admin' && page==='sessions') return <><div className="page-heading"><h1>Séances</h1></div>
    <div className="session-list">{sessions.map(s => <article className="session-row" key={s.id}><span className="session-icon"><Icon name="calendar"/></span>
      <div><h3>{modules.find(m => m.id===s.moduleId)?.title}</h3><p>{new Date(s.start).toLocaleString('fr-FR')} · {s.price} DH · {s.capacity} places</p></div></article>)}</div></>;
  if (role==='learner' && page==='evaluations') return <><div className="page-heading"><h1>Mes évaluations</h1><p>Suivez vos résultats et vos QCM disponibles.</p></div>
    {regs.map(r => <section className="panel" key={r.id}><h2>{data.modules.find(m => m.id===data.sessions.find(s => s.id===r.sessionId)?.moduleId)?.title}</h2>
      {data.attempts.filter(a => a.registrationId===r.id).map(a => <p key={a.id}>Score · {a.score}/{a.max}</p>)}
      <button className="secondary" onClick={() => navigate('learner','learning?focus='+encodeURIComponent(r.sessionId))}>Ouvrir la séance</button></section>)}
    {!regs.length && <p className="empty">Aucune inscription pour le moment.</p>}</>;
  if (page==='notifications') return <><div className="page-heading"><h1>Notifications</h1></div>
    {modules.filter(m => m.status!=='approved').map(m => <section className="panel" key={m.id}><strong>{m.title}</strong><p>{m.status==='pending'?'En attente de validation':'Refusé · '+m.reason}</p></section>)}
    {!modules.some(m => m.status!=='approved') && <p className="empty">Aucune notification pour le moment.</p>}</>;
  return null;
}
