import React from 'react';
import { Icon } from './Icons.jsx';
import { CourseArt, Avatar } from './Artwork.jsx';
import { StatusBadge, sessionState, formatDate } from './ProductViews.jsx';
import { SessionCalendar } from './SessionCalendar.jsx';

const modes={both:'Hybride',onsite:'Présentiel',online:'À distance'};
export function CatalogAgenda({data,sessionId,period='upcoming',onPeriod,onSession,onAgenda,openCourse}) {
  const filter=['upcoming','live','ended'].includes(period)?period:'upcoming';
  const sessions=data.sessions.filter(s => data.modules.some(m => m.id===s.moduleId && m.status==='approved'));
  const selected=sessions.find(s => s.id===sessionId);
  const moduleOf=s => data.modules.find(m => m.id===s?.moduleId);
  const state=s => sessionState(s);
  if (sessionId) {
    if (!selected) return <div className="product-empty">Séance introuvable. <button onClick={onAgenda}>Retour à l’agenda</button></div>;
    const module=moduleOf(selected), trainer=data.trainers.find(t => t.id===module.trainerId);
    return <div className="learner-course-page"><button className="text-button" onClick={onAgenda}><Icon name="back" size={16}/> Retour à l’agenda</button>
      <section className="learner-course-banner"><CourseArt title={module.title} domain={module.domain} image={module.image}/>
        <div><div className="section-kicker">FICHE SÉANCE</div><h1>{module.title}</h1><StatusBadge state={state(selected)}/><p>{module.description}</p></div></section>
      <section className="product-panel"><h2>Informations pratiques</h2><div className="product-facts">
        <div><span>Date</span><strong>{formatDate(selected.start)}</strong></div>
        <div><span>Modalité</span><strong>{modes[selected.mode]}</strong></div>
        <div><span>Durée</span><strong>{selected.minutes} min</strong></div><div><span>Tarif</span><strong>{selected.price} DH</strong></div></div>
        {trainer && <p className="course-meta"><Avatar person={trainer} size={32}/> {trainer.name}</p>}
        <button onClick={() => openCourse(module.id)}>Voir la formation <Icon name="arrow" size={16}/></button></section>
    </div>;
  }
  const groups={upcoming:sessions.filter(s => state(s)==='upcoming'),live:sessions.filter(s => state(s)==='live'),ended:sessions.filter(s => state(s)==='ended')};
  const visible=[...groups[filter]].sort((a,b)=>filter==='ended'?Date.parse(b.start)-Date.parse(a.start):Date.parse(a.start)-Date.parse(b.start));
  return <section className="learner-course-page">
    <header className="learner-course-heading"><div><h2>Agenda des séances</h2><p>Retrouvez les dates des formations et les séances passées.</p></div></header>
    <SessionCalendar sessions={sessions} modules={data.modules} onOpen={onSession}/>
    <div className="learner-tabs" role="tablist" aria-label="Période des séances">
      {[['upcoming','À venir'],['live','En cours'],['ended','Historique']].map(([id,label]) => <button key={id} role="tab" aria-selected={filter===id} onClick={() => onPeriod(id)}>{label} · {groups[id].length}</button>)}</div>
    <div className="session-list">{visible.map(s => <article className="session-row" key={s.id}><span className="session-icon"><Icon name="calendar"/></span>
      <div><h3>{moduleOf(s)?.title}</h3><p>{formatDate(s.start)} · {modes[s.mode]} · {s.price} DH</p></div>
      <StatusBadge state={state(s)}/><button className="secondary" onClick={() => onSession(s.id)}>Voir la séance <Icon name="arrow" size={16}/></button>
    </article>)}</div>
    {!visible.length && <div className="product-empty">Aucune séance dans cette période.</div>}
  </section>;
}
