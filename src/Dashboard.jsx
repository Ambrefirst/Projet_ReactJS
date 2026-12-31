import React from 'react';
import { Icon } from './Icons.jsx';
import { Avatar, CourseArt } from './Artwork.jsx';
import { LearnerNextAction, StatusBadge, sessionState } from './ProductViews.jsx';

export function Dashboard({data,role,trainer,registration,navigate}) {
  const modules=data.modules.filter(m => m.trainerId===trainer);
  const sessions=data.sessions.filter(s => modules.some(m => m.id===s.moduleId));
  const registrations=data.registrations.filter(r => sessions.some(s => s.id===r.sessionId));
  const own=data.learners.find(r => r.id===registration);
  const trainerPerson=data.trainers.find(t => t.id===trainer);
  const attempts=data.attempts.filter(a => data.quizzes.some(q => q.id===a.quizId && sessions.some(s => s.id===q.sessionId)));
  const success=attempts.length?Math.round(100*attempts.filter(a => a.score/a.max>=0.5).length/attempts.length):0;
  const ownRegistrations=data.registrations.filter(r => own && r.email===own.email);
  const learnerSession=data.sessions.find(s => s.id===ownRegistrations[0]?.sessionId);
  const title=id => data.modules.find(m => m.id===id)?.title || 'Module';
  const format=d => new Date(d).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'});
  const upcoming=sessions.filter(s => Date.parse(s.end)>Date.now()).sort((a,b) => Date.parse(a.start)-Date.parse(b.start));
  const metric=(label,value,page) => <button className="metric" key={label} onClick={() => navigate(role,page)}>
    <span className="metric-icon"><Icon name={{users:'users',trainers:'users',reviews:'check',domains:'layers',modules:'book',sessions:'calendar',presence:'users',quizzes:'chart',evaluations:'check',learning:'graduation'}[page.split('?')[0]]}/></span>
    <strong>{value}</strong><span>{label}</span>
  </button>;
  const sessionRow=s => <div className="schedule-row" key={s.id}>
    <div className="schedule-art"><CourseArt title={title(s.moduleId)} domain={data.modules.find(m => m.id===s.moduleId)?.domain}/></div>
    <span className="date-tile"><strong>{new Date(s.start).getDate()}</strong><small>{new Date(s.start).toLocaleDateString('fr-FR',{month:'short'})}</small></span>
    <div><strong>{title(s.moduleId)}</strong><p>{format(s.start)} · {s.mode==='online'?'À distance':s.mode==='onsite'?'Présentiel':'Hybride'}</p></div>
    <StatusBadge state={sessionState(s)}/>
    <button className="text-link" onClick={() => navigate(role,role==='trainer'?'sessions?session='+encodeURIComponent(s.id):'learning?focus='+encodeURIComponent(s.id))}>Voir <Icon name="arrow" size={16}/></button>
  </div>;
  return <>
    <div className="dashboard-heading">{role==='trainer' && <Avatar person={trainerPerson} size={58}/>}<div className="dashboard-heading-copy"><div className="section-kicker">ESPACE {role==='admin'?'ADMINISTRATION':role==='trainer'?'FORMATEUR':'APPRENANT'}</div>
      <h1>{role==='trainer' && data.trainers.find(t => t.id===trainer) ? 'Bonjour, '+data.trainers.find(t => t.id===trainer).name.split(' ')[0] : role==='learner' && own ? 'Bonjour, '+own.name.split(' ')[0] : 'Tableau de bord'}</h1>
      <p>Retrouvez vos informations et activités en un coup d’œil.</p></div>
      <span className="dashboard-date"><Icon name="calendar" size={18}/>{new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</span></div>
    {role==='admin' && <>
      <div className="metrics">
        {metric('Apprenants',data.learners.length,'users?role=learner')}
        {metric('Formateurs',data.trainers.length,'trainers')}
        {metric('Séances',data.sessions.length,'sessions')}
      </div>
      <div className="dashboard-columns"><ActivityChart sessions={data.sessions}/>
      <section className="dashboard-panel"><div className="section-kicker">À TRAITER</div><h2>Validations en attente</h2>
        <button className="queue-line product-queue-link" onClick={() => navigate(role,'trainers?status=pending')}><Icon name="user"/><span>Formateurs</span><b>{data.trainers.filter(t => t.status==='pending').length}</b><Icon name="arrow" size={15}/></button>
        <button className="queue-line product-queue-link" onClick={() => navigate(role,'reviews?status=pending')}><Icon name="book"/><span>Modules</span><b>{data.modules.filter(m => m.status==='pending').length}</b><Icon name="arrow" size={15}/></button>
        <button className="secondary" onClick={() => navigate(role,'reviews?status=pending')}>Ouvrir les validations <Icon name="arrow" size={16}/></button>
      </section></div>
    </>}
    {role==='trainer' && <>
      <div className="metrics">
        {metric('Mes modules',modules.length,'modules')}
        {metric('Mes séances',sessions.length,'sessions')}
        {metric('Inscriptions',registrations.length,'presence')}
        {metric('Réussite QCM',attempts.length?success+' %':'—','quizzes')}
      </div>
      <div className="trainer-dashboard-grid"><div>
      <section className="dashboard-panel"><div className="section-heading"><h2>Mes prochaines séances</h2><button className="text-link" onClick={() => navigate(role,'sessions')}>Voir tout <Icon name="arrow" size={16}/></button></div>
      {upcoming.map(sessionRow)}{!upcoming.length && <p>Aucune séance prévue.</p>}</section>
      <section className="dashboard-panel"><div className="section-heading"><h2>Résultats des QCM</h2><button className="secondary" onClick={() => navigate(role,'quizzes')}>Voir les résultats</button></div>
        <div className="quiz-progress"><span style={{width:success+'%'}}/></div><p>{attempts.length} tentative(s) · {attempts.length?success+' % de réussite':'Aucun résultat'}</p>
      </section>
      </div><aside className="trainer-quick"><Icon name="graduation" size={62}/><h2>Gérez vos modules et séances facilement</h2>
        <button onClick={() => navigate(role,'modules')}>Accéder <Icon name="arrow" size={16}/></button></aside></div>
      <section className="dashboard-panel"><h2>Liste des inscrits</h2>{sessions.map(s => <details className="detail" key={s.id}>
        <summary>{title(s.moduleId)} · {format(s.start)}</summary>
        {registrations.filter(r => r.sessionId===s.id).map(r => <p key={r.id}>{r.name} · {r.mode==='online'?'À distance':'Présentiel'}</p>)}
        {!registrations.some(r => r.sessionId===s.id) && <p>Aucun inscrit.</p>}
      </details>)}</section>
      <section className="dashboard-panel"><h2>Historique des séances</h2>{sessions.filter(s => Date.parse(s.end)<=Date.now()).map(sessionRow)}</section>
    </>}
    {role==='learner' && <>
      <div className="metrics">
        {metric('Mes inscriptions',ownRegistrations.length,'learning')}
        {metric('Mes résultats QCM',data.attempts.filter(a => ownRegistrations.some(r => r.id===a.registrationId)).length,'evaluations')}
        {metric('Mes avis',data.ratings.filter(a => ownRegistrations.some(r => r.id===a.registrationId)).length,'learning')}
      </div>
      <LearnerNextAction data={data} registrations={ownRegistrations} navigate={navigate}/>
      {learnerSession && <>
        <section className="dashboard-panel"><div className="section-heading"><h2>Mes prochaines séances</h2>
          <button className="secondary" onClick={() => navigate(role,'learning')}>Mes inscriptions</button></div>
          {data.sessions.filter(s => ownRegistrations.some(r => r.sessionId===s.id) && Date.parse(s.end)>Date.now()).map(sessionRow)}
          {!data.sessions.some(s => ownRegistrations.some(r => r.sessionId===s.id) && Date.parse(s.end)>Date.now()) && <p>Aucune séance à venir.</p>}
        </section>
        <section className="dashboard-panel"><h2>Progression des évaluations</h2>
          {ownRegistrations.map(r => {
            const s=data.sessions.find(x => x.id===r.sessionId);
            const quizzes=data.quizzes.filter(q => q.sessionId===r.sessionId);
            const done=quizzes.filter(q => data.attempts.some(a => a.quizId===q.id && a.registrationId===r.id)).length;
            return <div className="detail" key={r.id}><strong>{title(s?.moduleId)}</strong>
              {s && <p className="progress-session-date">{format(s.start)}</p>}
              <div className="quiz-progress"><span style={{width:(quizzes.length?100*done/quizzes.length:0)+'%'}}/></div>
              <small>{quizzes.length ? done+" / "+quizzes.length+" QCM terminés" : "Aucun QCM publié pour cette séance"}</small></div>;
          })}
        </section>
        <section className="dashboard-panel"><h2>Historique des séances</h2>
          {data.sessions.filter(s => ownRegistrations.some(r => r.sessionId===s.id) && Date.parse(s.end)<=Date.now()).map(sessionRow)}
        </section>
      </>}
    </>}
  </>;
}

export function ActivityChart({sessions}) {

  const months=Array.from({length:6},(_,i) => {

    const d=new Date(); d.setDate(1); d.setMonth(d.getMonth()-5+i);

    return {label:d.toLocaleDateString('fr-FR',{month:'short'}),year:d.getFullYear(),month:d.getMonth()};

  }).map(m => ({...m,count:sessions.filter(s => {const d=new Date(s.start);return d.getFullYear()===m.year && d.getMonth()===m.month;}).length}));

  const max=Math.max(1,...months.map(m => m.count));

  const points=months.map((m,i) => [12+i*55,110-90*m.count/max]);
  const line=points.map(([x,y],i) => i?'L'+x+' '+y:'M'+x+' '+y).join(' ');
  return <section className="dashboard-panel"><div className="section-kicker">STATISTIQUES</div><h2>Activité récente</h2><p>Les six derniers mois</p>

    <svg className="activity-line" viewBox="0 0 300 125" role="img" aria-label={months.map(m => m.label+' '+m.count).join(', ')}>
      {[20,50,80,110].map(y => <path key={y} d={'M12 '+y+'H287'} stroke="#e2e5f5"/>)}
      <path d={line+' L287 110 L12 110 Z'} fill="#7465ef20"/><path d={line} fill="none" stroke="#3739d9" strokeWidth="2.5" strokeLinejoin="round"/>
      {points.map(([x,y],i) => <circle key={i} cx={x} cy={y} r="3" fill="#3739d9"/>)}
    </svg><div className="activity-labels">{months.map(m => <small key={m.label}>{m.label}</small>)}</div>

  </section>;

}

