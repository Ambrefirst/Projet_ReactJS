import React, { useState } from 'react';
import { CourseArt, HeroArt } from './Artwork.jsx';
import { Icon } from './Icons.jsx';
import { StatusBadge, sessionState, formatDate } from './ProductViews.jsx';
import { QuizPlayer } from './QuizPlayer.jsx';
import { form, submit } from './ui.jsx';

const modes={online:'À distance',onsite:'Présentiel',both:'Hybride'};
function enrolled(data,learnerId) {
  const email=data.learners.find(p => p.id===learnerId)?.email;
  return data.registrations.filter(r => email && r.email===email).flatMap(reg => {
    const session=data.sessions.find(s => s.id===reg.sessionId);
    const module=data.modules.find(m => m.id===session?.moduleId);
    if (!session || !module) return [];
    const quizzes=data.quizzes.filter(q => q.sessionId===session.id);
    const done=quizzes.filter(q => data.attempts.some(a => a.quizId===q.id && a.registrationId===reg.id)).length;
    return [{reg,session,module,quizzes,done}];
  });
}
export function LearnerCourses({data,learnerId,focus,navigate,action}) {
  const [tab,setTab]=useState('all');
  const items=enrolled(data,learnerId);
  const open=id => navigate('learner','learning?focus='+encodeURIComponent(id));
  const selected=items.find(x => x.session.id===focus);
  if (focus) {
    if (!selected) return <section className="product-empty">Inscription introuvable. <button onClick={() => navigate('learner','learning')}>Retour aux inscriptions</button></section>;
    const {reg,session,module,quizzes,done}=selected;
    const chapters=session.chapterSnapshot || module.chapters || [];
    const elements=session.elements || chapters.flatMap((c,i) => (session.chapters || []).includes(i) ? c.items.map((_,j) => ({chapter:i,item:j})) : []);
    const rating=data.ratings.find(r => r.registrationId===reg.id);
    const attended=data.onsiteAttendance?.includes(reg.id) || data.attendanceRounds?.some(r => r.responses[reg.id]);
    const ended=sessionState(session)==='ended';
    return <div className="learner-course-page">
      <button className="text-button" onClick={() => navigate('learner','learning')}><Icon name="back" size={16}/> Mes inscriptions</button>
      <section className="learner-course-banner"><CourseArt title={module.title} domain={module.domain} image={module.image}/>
        <div><div className="section-kicker">{module.domain}</div><h1>{module.title}</h1><p>{module.description || 'Retrouvez les informations de votre formation.'}</p>
          <StatusBadge state={sessionState(session)}/></div></section>
      <div className="learner-detail-grid"><section className="product-panel"><h2>Programme de la séance</h2>
        {elements.map((e,i) => {const item=chapters[e.chapter]?.items[e.item];return item && <div className="product-list-line" key={i}><span>{item.title}</span><small>{item.minutes} min</small></div>;})}
        {!elements.length && <p>Programme non renseigné.</p>}</section>
        <section className="product-panel"><h2>Informations pratiques</h2><p><Icon name="calendar" size={17}/> {formatDate(session.start)}</p>
          <p>{modes[reg.mode]} · {session.minutes} min</p>
          {reg.mode==='online' && sessionState(session)==='live' && <button onClick={() => navigate('learner','learning?live='+encodeURIComponent(session.id))}>Ouvrir la séance en direct</button>}
          <button className="secondary" onClick={() => navigate('learner','evaluations')}>Mes évaluations · {done}/{quizzes.length}</button></section></div>
      <section className="product-panel"><h2>Mon avis sur la séance</h2>
        {rating ? <p>Note enregistrée · {rating.stars}/5</p> : !ended ? <p>Disponible après la fin de la séance.</p> : !attended ? <p>La participation doit être confirmée par le suivi de présence.</p> :
          form(b => action('rate',{registrationId:reg.id,stars:Number(b.stars),comment:b.comment}), <>
            <fieldset><legend>Note</legend>{[1,2,3,4,5].map(n => <label className="check" key={n}><input type="radio" name="stars" value={n} required/>{n}/5</label>)}</fieldset>
            <label>Commentaire facultatif<input name="comment"/></label>{submit('Évaluer la séance')}</>)}</section>
    </div>;
  }
  const visible=items.filter(x => tab==='all' || (tab==='ended' ? sessionState(x.session)==='ended' : sessionState(x.session)!=='ended'));
  return <div className="learner-course-page">
    <header className="learner-course-heading"><div><div className="section-kicker">ESPACE APPRENANT</div><h1>Mes inscriptions</h1><p>Les formations auxquelles vous êtes inscrit.</p></div>
      <button className="secondary" onClick={() => navigate('learner','catalogue')}><Icon name="search" size={17}/> Explorer le catalogue</button></header>
    <section className="learner-collection-banner"><div><div className="section-kicker">MA BIBLIOTHÈQUE</div>
      <h2>Vos formations, au même endroit</h2><p>{items.length} inscription(s) · {items.filter(x => sessionState(x.session)!=='ended').length} séance(s) à venir ou en cours</p></div>
      <HeroArt/></section>
    <div className="learner-tabs" role="tablist" aria-label="Filtrer les inscriptions">
      {[['all','Toutes'],['active','À venir / en cours'],['ended','Terminées']].map(([id,label]) => <button role="tab" aria-selected={tab===id} key={id} onClick={() => setTab(id)}>{label}</button>)}</div>
    <div className="learner-course-grid">{visible.map(({reg,session,module,quizzes,done},i) =>
      <article className="learner-course-card" key={reg.id}>
        <CourseArt title={module.title} domain={module.domain} image={module.image} index={i}/>
        <div className="learner-card-body"><div className="learner-card-top"><span className="learner-domain">{module.domain}</span><StatusBadge state={sessionState(session)}/></div>
          <h2>{module.title}</h2><p className="learner-card-description">{module.description || 'Formation inscrite à votre espace.'}</p>
          <div className="learner-card-meta"><span><Icon name="calendar" size={16}/> {formatDate(session.start)}</span><span><Icon name="globe" size={16}/> {modes[reg.mode]}</span></div>
          <div className="learner-card-progress"><span>QCM réalisés</span><strong>{done}/{quizzes.length}</strong></div>
          <div className="learner-progress-track"><i style={{width:(quizzes.length?100*done/quizzes.length:0)+'%'}}/></div>
          <button className="learner-card-button" onClick={() => open(session.id)}>Voir ma formation <Icon name="arrow" size={17}/></button>
        </div></article>)}</div>
    {!visible.length && <div className="product-empty">Aucune inscription dans cette catégorie. <button className="text-link" onClick={() => setTab('all')}>Voir toutes</button></div>}
  </div>;
}
export function LearnerEvaluations({data,learnerId,quizId,navigate,action}) {
  const entries=enrolled(data,learnerId).flatMap(x => x.quizzes.map((quiz,i) => ({...x,quiz,index:i,attempt:data.attempts.find(a => a.quizId===quiz.id && a.registrationId===x.reg.id)})));
  const [filter,setFilter]=useState('all');
  const selected=entries.find(x => x.quiz.id===quizId);
  const open=id => navigate('learner','evaluations?quiz='+encodeURIComponent(id));
  if (quizId) return <div className="learner-course-page">
    <button className="text-button" onClick={() => navigate('learner','evaluations')}><Icon name="back" size={16}/> Mes évaluations</button>
    {selected ? <section className="product-panel"><div className="section-kicker">ÉVALUATION QCM</div><h1>{selected.module.title}</h1>
      <p>QCM {selected.index+1} · {selected.quiz.questions.length} question(s)</p>
      <QuizPlayer key={selected.quiz.id} quiz={selected.quiz} registration={selected.reg.id} attempt={selected.attempt} action={action}/></section> :
      <div className="product-empty">Évaluation introuvable.</div>}
  </div>;
  const visible=entries.filter(x => filter==='all' || (filter==='done' ? !!x.attempt : !x.attempt));
  return <div className="learner-course-page"><header className="learner-course-heading"><div><div className="section-kicker">ESPACE APPRENANT</div><h1>Mes évaluations</h1><p>Retrouvez vos QCM et vos résultats.</p></div></header>
    <div className="learner-tabs" role="tablist" aria-label="Filtrer les évaluations">
      {[['all','Toutes'],['todo','À réaliser'],['done','Terminées']].map(([id,label]) => <button role="tab" aria-selected={filter===id} key={id} onClick={() => setFilter(id)}>{label}</button>)}</div>
    <div className="learner-course-grid">{visible.map(({quiz,module,index,attempt}) => <article className="learner-course-card evaluation-card" key={quiz.id}>
      <div className="learner-card-body"><div className="learner-card-top"><span className="learner-domain">QCM {index+1}</span><span className="product-status">{attempt?'Terminé':'À réaliser'}</span></div>
      <h2>{module.title}</h2><p>{quiz.questions.length} question(s){attempt && ' · Score '+attempt.score+'/'+attempt.max}</p>
      <button className="learner-card-button" onClick={() => open(quiz.id)}>{attempt?'Voir mon résultat':'Commencer le QCM'} <Icon name="arrow" size={17}/></button></div></article>)}</div>
    {!visible.length && <div className="product-empty">Aucun QCM dans cette catégorie pour le moment.</div>}
  </div>;
}

export function LearnerAttendance({data,learnerId}) {
  const items=enrolled(data,learnerId);
  return <div className="learner-course-page"><header className="learner-course-heading"><div>
    <div className="section-kicker">ESPACE APPRENANT</div><h1>Mes présences</h1><p>Consultez les confirmations enregistrées pour vos séances.</p></div></header>
    {items.map(({reg,session,module}) => {
      const rounds=(data.attendanceRounds || []).filter(r => r.sessionId===session.id && r.registrationIds.includes(reg.id));
      const onsite=data.onsiteAttendance?.includes(reg.id);
      return <section className="product-panel" key={reg.id}><div className="product-section-heading"><h2>{module.title}</h2><StatusBadge state={sessionState(session)}/></div>
        <p>{formatDate(session.start)} · {modes[reg.mode]}</p>
        {onsite && <p className="presence-confirmed">Présence sur place confirmée</p>}
        {rounds.map(r => <div className="product-list-line" key={r.id}><span>Vérification du {formatDate(r.started)}</span>
          <strong>{r.responses[reg.id]?'Confirmée':Date.parse(r.deadline)>Date.now()?'En cours':'Sans réponse'}</strong></div>)}
        {!onsite && !rounds.length && <p className="product-muted">Aucune confirmation enregistrée.</p>}
      </section>;
    })}
    {!items.length && <div className="product-empty">Aucune inscription pour le moment.</div>}
  </div>;
}
