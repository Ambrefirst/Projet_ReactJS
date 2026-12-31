import React from 'react';
import { Icon } from './Icons.jsx';
import { CourseArt } from './Artwork.jsx';

export function PublicPages({data,page,sessionId,openDomain,openCourse,openSession,openTrainer,back}) {
  if (page==='sessions' && sessionId) {
    const session=data.sessions.find(s => s.id===sessionId);
    const module=data.modules.find(m => m.id===session?.moduleId && m.status==='approved');
    if (!session || !module) return <section className="product-empty">Séance introuvable. <button onClick={back}>Retour à l’agenda</button></section>;
    const trainer=data.trainers.find(t => t.id===module.trainerId && t.status==='approved');
    return <div className="learner-course-page"><button className="text-button" onClick={back}><Icon name="back" size={16}/> Retour</button>
      <section className="learner-course-banner"><CourseArt title={module.title} domain={module.domain} image={module.image}/>
        <div><div className="section-kicker">FICHE SÉANCE</div><h1>{module.title}</h1><p>{module.description}</p></div></section>
      <section className="product-panel"><h2>Informations pratiques</h2><p>{new Date(session.start).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'})} · {session.minutes} min</p>
        <p>{session.mode==='both'?'Hybride':session.mode==='online'?'À distance':'Présentiel'} · {session.price} DH</p>
        <button onClick={() => openCourse(module.id)}>Voir la formation <Icon name="arrow" size={16}/></button></section>
      {trainer && <section className="product-panel"><h2>Formateur</h2><p>{trainer.name} · {trainer.specialty}</p>
        <button className="secondary" onClick={() => openTrainer(trainer.id)}>Voir son profil <Icon name="arrow" size={16}/></button></section>}
    </div>;
  }
  if (page==='domaines') return <>
    <div className="page-heading"><div className="section-kicker">EXPLORER</div><h1>Domaines de formation</h1><p>Parcourez les disciplines et leurs programmes.</p></div>
    <div className="course-grid">{data.domains.map((d,i) => <article className="course-card" key={d.id}>
      <CourseArt domain={d.name} index={i}/><div className="course-body"><h3>{d.name}</h3><p>{d.children.join(' · ')}</p>
        <button className="secondary" onClick={() => openDomain(d.name)}>Voir les formations <Icon name="arrow" size={16}/></button></div>
    </article>)}</div>
  </>;
  const sessions=data.sessions.filter(s => Date.parse(s.end)>Date.now() && data.modules.some(m => m.id===s.moduleId && m.status==='approved')).sort((a,b) => Date.parse(a.start)-Date.parse(b.start));
  return <>
    <div className="page-heading"><div className="section-kicker">AGENDA</div><h1>Prochaines séances</h1><p>Consultez les dates, modalités et tarifs des formations.</p></div>
    <div className="session-list">{sessions.map(s => {
      const m=data.modules.find(x => x.id===s.moduleId);
      return <article className="session-row" key={s.id}><span className="session-icon"><Icon name="calendar"/></span>
        <div><h3>{m.title}</h3><p>{new Date(s.start).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'})} · {s.mode==='both'?'Hybride':s.mode==='online'?'À distance':'Présentiel'} · {s.price} DH</p></div>
        <button className="secondary" onClick={() => openSession(s.id)}>Voir la séance <Icon name="arrow" size={16}/></button>
      </article>;
    })}</div>
    {!sessions.length && <p className="empty">Aucune séance à venir.</p>}
  </>;
}
