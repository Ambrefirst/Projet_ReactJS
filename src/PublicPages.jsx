import React from 'react';
import { Icon } from './Icons.jsx';
import { CourseArt } from './Artwork.jsx';

export function PublicPages({data,page,openDomain,openCourse}) {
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
        <button className="secondary" onClick={() => openCourse(m.id)}>Voir la formation <Icon name="arrow" size={16}/></button>
      </article>;
    })}</div>
    {!sessions.length && <p className="empty">Aucune séance à venir.</p>}
  </>;
}
