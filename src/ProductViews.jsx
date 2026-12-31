import React, { useMemo, useState } from 'react';
import { Avatar, CourseArt } from './Artwork.jsx';
import { Icon } from './Icons.jsx';

export const formatDate = value => value ? new Date(value).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'}) : 'Date non renseignée';
export function sessionState(s, now=Date.now()) {
  if (now<Date.parse(s.start)) return 'upcoming';
  if (now<Date.parse(s.end)) return 'live';
  return 'ended';
}
const labels={upcoming:'À venir',live:'En cours',ended:'Terminée',approved:'Validé',pending:'En attente',rejected:'Refusé'};
export function StatusBadge({state}) {
  return <span className={'product-status status-'+state}><i/>{labels[state] || state}</span>;
}
const normalized = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const modeLabel = mode => ({online:'À distance',onsite:'Présentiel',both:'Hybride'}[mode] || mode);
const titleOf = (data,s) => data.modules.find(m => m.id===s?.moduleId)?.title || 'Formation';

export function PeopleDirectory({data,personId,navigate,action,kindOnly,statusFilter,kindFilter}) {
  const [query,setQuery]=useState(''),[kind,setKind]=useState(kindOnly || kindFilter || 'all'),[status,setStatus]=useState(statusFilter || 'all');
  const people=useMemo(() => [
    ...data.learners.map(p => ({...p,kind:'learner'})),
    ...data.trainers.map(p => ({...p,kind:'trainer'}))
  ],[data.learners,data.trainers]);
  const person=people.find(p => p.id===personId);
  const roleLabel=p => p.kind==='trainer'?'Formateur':'Apprenant';
  const filtered=people.filter(p => (kind==='all' || p.kind===kind) &&
    (status==='all' || (p.status || 'active')===status) &&
    normalized([p.name,p.email,p.specialty].join(' ')).includes(normalized(query)));
  const open=id => navigate('admin','users'+(id?'?person='+encodeURIComponent(id):''));
  if (person) {
    const regs=data.registrations.filter(r => r.email===person.email);
    const modules=data.modules.filter(m => m.trainerId===person.id);
    return <section className="product-page">
      <button className="text-button" onClick={() => open('')}><Icon name="back" size={17}/> Retour aux utilisateurs</button>
      <div className="product-person-hero"><Avatar person={person} size={76}/><div><div className="section-kicker">{roleLabel(person)}</div><h1>{person.name}</h1><p>{person.email}</p></div>
        {person.status && <StatusBadge state={person.status}/>}</div>
      <div className="product-split">
        <section className="product-panel"><h2>Informations du profil</h2>
          <dl className="product-facts"><div><dt>E-mail</dt><dd>{person.email}</dd></div><div><dt>Téléphone</dt><dd>{person.phone || 'Non renseigné'}</dd></div>
          {person.kind==='trainer' && <><div><dt>Spécialité</dt><dd>{person.specialty || 'Non renseignée'}</dd></div><div><dt>Qualifications</dt><dd>{person.qualifications || 'Non renseignées'}</dd></div></>}</dl>
          {person.kind==='trainer' && person.status==='pending' && <div className="actions">
            <button onClick={() => action('trainer-review',{id:person.id,approve:true})}>Valider le formateur</button>
            <button className="secondary" onClick={() => action('trainer-review',{id:person.id,approve:false})}>Refuser</button></div>}
        </section>
        <section className="product-panel"><h2>{person.kind==='trainer'?'Modules associés':'Inscriptions'}</h2>
          {person.kind==='trainer' ? modules.map(m => <button className="product-list-link" key={m.id} onClick={() => navigate('admin','reviews?module='+encodeURIComponent(m.id))}>
            <span>{m.title}</span><StatusBadge state={m.status}/></button>) :
            regs.map(r => {const s=data.sessions.find(x => x.id===r.sessionId);return s && <div className="product-list-line" key={r.id}><span>{titleOf(data,s)}<small>{formatDate(s.start)}</small></span><StatusBadge state={sessionState(s)}/></div>;})}
          {!(person.kind==='trainer'?modules.length:regs.length) && <p className="product-muted">Aucun élément associé pour le moment.</p>}
        </section>
      </div>
    </section>;
  }
  return <section className="product-page">
    <div className="product-heading"><div><div className="section-kicker">ADMINISTRATION</div><h1>{kindOnly==='trainer'?'Formateurs':'Utilisateurs'}</h1><p>Retrouvez les profils et consultez leurs informations.</p></div></div>
    <div className="product-filters">
      <label className="product-search"><Icon name="search" size={18}/><input aria-label="Rechercher un utilisateur" placeholder="Nom, e-mail ou spécialité…" value={query} onChange={e => setQuery(e.target.value)}/></label>
      {!kindOnly && <label>Rôle<select value={kind} onChange={e => setKind(e.target.value)}><option value="all">Tous les rôles</option><option value="learner">Apprenants</option><option value="trainer">Formateurs</option></select></label>}
      <label>Statut<select value={status} onChange={e => setStatus(e.target.value)}><option value="all">Tous les statuts</option><option value="active">Profil apprenant</option><option value="pending">En attente</option><option value="approved">Validé</option><option value="rejected">Refusé</option></select></label>
    </div>
    <div className="product-section-heading"><h2>Profils</h2><span className="product-count">{filtered.length}</span></div>
    <div className="product-directory">{filtered.map(p => <button className="product-person-row" key={p.kind+p.id} onClick={() => open(p.id)}>
      <Avatar person={p} size={46}/><span className="product-row-copy"><strong>{p.name}</strong><small>{p.email}</small></span>
      <span className="product-role-label">{roleLabel(p)}</span>{p.status && <StatusBadge state={p.status}/>}<Icon name="arrow" size={17}/>
    </button>)}</div>
    {!filtered.length && <div className="product-empty">Aucun profil ne correspond à ces filtres. <button className="text-link" onClick={() => {setQuery('');setKind(kindOnly || 'all');setStatus('all');}}>Réinitialiser</button></div>}
    <h2>Messages de contact</h2>{(data.contacts || []).map(c => <article className="product-panel" key={c.id}><strong>{c.name} · {c.email}</strong><p>{c.message}</p></article>)}
    {!data.contacts?.length && <p className="product-muted">Aucun message reçu.</p>}
  </section>;
}

export function TrainerSessionDetail({data,sessionId,trainer,navigate}) {
  const session=data.sessions.find(s => s.id===sessionId && data.modules.some(m => m.id===s.moduleId && m.trainerId===trainer));
  if (!session) return <div className="product-empty">Séance introuvable. <button className="text-link" onClick={() => navigate('trainer','sessions')}>Retour aux séances</button></div>;
  const module=data.modules.find(m => m.id===session.moduleId);
  const regs=data.registrations.filter(r => r.sessionId===session.id);
  const rounds=(data.attendanceRounds || []).filter(r => r.sessionId===session.id);
  const quizzes=data.quizzes.filter(q => q.sessionId===session.id);
  const ratings=data.ratings.filter(r => r.sessionId===session.id);
  const name=id => regs.find(r => r.id===id)?.name || 'Apprenant';
  const attended=id => data.onsiteAttendance?.includes(id) || rounds.some(r => r.responses[id]);
  const chapters=session.chapterSnapshot || module.chapters || [];
  const elements=session.elements || chapters.flatMap((c,i) => (session.chapters || []).includes(i) ? c.items.map((_,j) => ({chapter:i,item:j})) : []);
  return <section className="product-page">
    <button className="text-button" onClick={() => navigate('trainer','sessions')}><Icon name="back" size={17}/> Retour aux séances</button>
    <div className="product-session-hero"><CourseArt title={module.title} domain={module.domain} image={module.image}/>
      <div><div className="section-kicker">DÉTAIL DE LA SÉANCE</div><h1>{module.title}</h1>
        <StatusBadge state={sessionState(session)}/><p>{formatDate(session.start)} · {session.minutes} min · {modeLabel(session.mode)}</p></div>
    </div>
    <div className="product-metrics"><div><small>Inscrits</small><strong>{regs.length} / {session.capacity}</strong></div>
      <div><small>Tarif</small><strong>{session.price} DH</strong></div><div><small>QCM publiés</small><strong>{quizzes.length}</strong></div>
      <div><small>Note moyenne</small><strong>{ratings.length?(ratings.reduce((n,r) => n+r.stars,0)/ratings.length).toFixed(1)+'/5':'—'}</strong></div></div>
    <div className="product-split">
      <section className="product-panel"><div className="product-section-heading"><h2>Inscrits</h2><span className="product-count">{regs.length}</span></div>
        {regs.map(r => <div className="product-list-line" key={r.id}><span>{r.name}<small>{modeLabel(r.mode)}</small></span><span className="product-role-label">{attended(r.id)?'Présence confirmée':'Présence non confirmée'}</span></div>)}
        {!regs.length && <p className="product-muted">Aucun inscrit pour le moment.</p>}
      </section>
      <section className="product-panel"><h2>Présence</h2><p>{rounds.length} vérification(s) à distance</p>
        {rounds.map(r => <div className="product-list-line" key={r.id}><span>{formatDate(r.started)}<small>{r.registrationIds.filter(id => r.responses[id]).map(name).join(', ') || 'Aucune réponse'}</small></span></div>)}
        <button className="secondary" onClick={() => navigate('trainer','presence?session='+encodeURIComponent(session.id))}>Ouvrir le suivi des présences</button>
      </section>
      <section className="product-panel"><h2>QCM et résultats</h2>
        {quizzes.map((q,i) => <div className="product-list-line" key={q.id}><span>QCM {i+1}<small>{q.questions.length} question(s)</small></span></div>)}
        {data.attempts.filter(a => quizzes.some(q => q.id===a.quizId)).map(a => <div className="product-list-line" key={a.id}><span>{name(a.registrationId)}</span><strong>{a.score} / {a.max}</strong></div>)}
        {!quizzes.length && <p className="product-muted">Aucun QCM publié.</p>}
        <button className="secondary" onClick={() => navigate('trainer','quizzes?session='+encodeURIComponent(session.id))}>Gérer les QCM</button>
      </section>
      <section className="product-panel"><h2>Avis des apprenants</h2>
        {ratings.map((r,i) => <div className="product-list-line" key={r.registrationId || i}><span>{name(r.registrationId)}<small>{r.comment || 'Sans commentaire'}</small></span><strong>{r.stars}/5</strong></div>)}
        {!ratings.length && <p className="product-muted">Aucun avis pour cette séance.</p>}
      </section>
    </div>
    <section className="product-panel"><h2>Programme prévu</h2>
      {elements.map((e,i) => {const item=chapters[e.chapter]?.items[e.item];return item && <div className="product-list-line" key={i}><span>{item.title}</span><small>{item.minutes} min</small></div>;})}
      {!elements.length && <p className="product-muted">Programme détaillé non renseigné.</p>}
    </section>
  </section>;
}
export function LearnerNextAction({data,registrations,navigate}) {
  const now=Date.now();
  const items=registrations.map(r => ({registration:r,session:data.sessions.find(s => s.id===r.sessionId)})).filter(x => x.session);
  const live=items.filter(x => sessionState(x.session,now)==='live').sort((a,b)=>Date.parse(a.session.end)-Date.parse(b.session.end))[0];
  const upcoming=items.filter(x => sessionState(x.session,now)==='upcoming').sort((a,b)=>Date.parse(a.session.start)-Date.parse(b.session.start))[0];
  const rate=items.filter(x => sessionState(x.session,now)==='ended' && !data.ratings.some(r => r.registrationId===x.registration.id) &&
    (data.onsiteAttendance?.includes(x.registration.id) || data.attendanceRounds?.some(r => r.responses[x.registration.id])))
    .sort((a,b)=>Date.parse(b.session.end)-Date.parse(a.session.end))[0];
  const next=live || upcoming || rate;
  const label=live?'Séance en cours':upcoming?'Prochaine séance':rate?'Séance à évaluer':'Votre espace';
  const open=() => {
    if (!next) return navigate('public','catalogue');
    if (live && live.registration.mode==='online') return navigate('learner','learning?live='+encodeURIComponent(live.session.id));
    navigate('learner','learning?focus='+encodeURIComponent(next.session.id));
  };
  return <section className="product-next">
    <div><div className="section-kicker">{label.toUpperCase()}</div>
      <h2>{next?titleOf(data,next.session):'Découvrez les formations'}</h2>
      <p>{next?formatDate(next.session.start)+' · '+modeLabel(next.registration.mode):'Explorez le catalogue pour trouver votre prochaine séance.'}</p>
      {next && <StatusBadge state={sessionState(next.session)}/>}</div>
    <button onClick={open}>{live && live.registration.mode==='online'?'Ouvrir la séance en direct':live?'Voir ma séance':upcoming?'Voir ma séance':rate?'Voir la séance à évaluer':'Explorer le catalogue'} <Icon name="arrow" size={17}/></button>
  </section>;
}
