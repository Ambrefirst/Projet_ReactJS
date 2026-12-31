import React, { useState } from 'react';
import { Avatar, CourseArt, HeroArt } from './Artwork.jsx';
import { Icon } from './Icons.jsx';
import { StatusBadge, sessionState, formatDate } from './ProductViews.jsx';
import { ActivityChart } from './Dashboard.jsx';

const startOfWeek=date => {const d=new Date(date);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d;};
const addDays=(date,n) => {const d=new Date(date);d.setDate(d.getDate()+n);return d;};
export function DashboardHome({data,role,trainer,registration,navigate}) {
  const [week,setWeek]=useState(()=>startOfWeek(Date.now())),[day,setDay]=useState(null);
  const person=role==='trainer'?data.trainers.find(p => p.id===trainer):role==='learner'?data.learners.find(p => p.id===registration):null;
  const ownRegs=data.registrations.filter(r => person && r.email===person.email);
  const modules=role==='trainer'?data.modules.filter(m => m.trainerId===trainer):data.modules;
  const sessions=data.sessions.filter(s => role==='admin' || (role==='trainer'?modules.some(m => m.id===s.moduleId):ownRegs.some(r => r.sessionId===s.id)))
    .sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  const upcoming=sessions.filter(s => Date.parse(s.end)>Date.now());
  const next=upcoming[0];
  const moduleOf=s => data.modules.find(m => m.id===s?.moduleId);
  const openSession=s => navigate(role,role==='trainer'?'sessions?session='+encodeURIComponent(s.id):
    role==='learner'?'learning?focus='+encodeURIComponent(s.id):'sessions');
  const shortcuts=role==='admin'?
    [['Utilisateurs','users','users',data.learners.length+data.trainers.length],['Formateurs','trainers','users',data.trainers.length],['Contenus','reviews','book',data.modules.filter(m => m.status==='pending').length],['Séances','sessions','calendar',sessions.length]]:
    role==='trainer'?
    [['Mes modules','modules','layers',modules.length],['Mes séances','sessions','calendar',sessions.length],['Évaluations','quizzes','check',data.quizzes.filter(q => sessions.some(s => s.id===q.sessionId)).length],['Présences','presence','activity',sessions.length]]:
    [['Mes formations','learning','book',ownRegs.length],['Évaluations','evaluations','check',data.attempts.filter(a => ownRegs.some(r => r.id===a.registrationId)).length],['Mon profil','profile','user',null],['Catalogue',null,'search',null]];
  const days=Array.from({length:7},(_,i)=>addDays(week,i));
  const sameDay=(a,b)=>a.toDateString()===b.toDateString();
  const weekSessions=sessions.filter(s => {const d=new Date(s.start);return day?sameDay(d,day):d>=week && d<addDays(week,7);});
  const first=person?.name?.split(' ')[0];
  return <div className="home-dashboard">
    <div className="home-dashboard-title"><div><div className="section-kicker">ESPACE {{admin:'ADMINISTRATION',trainer:'FORMATEUR',learner:'APPRENANT'}[role]}</div>
      <h1>Tableau de bord</h1></div><span><Icon name="calendar" size={17}/> {new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</span></div>
    <div className="home-dashboard-layout"><div className="home-dashboard-main">
      <section className="home-welcome"><div><div className="home-welcome-kicker"><Icon name="spark" size={15}/> VOTRE ESPACE FORMA</div>
        <h2>{first?'Bonjour, '+first+' !':'Bienvenue, Administrateur'}</h2>
        <p>{role==='admin'?'Suivez les contenus et les activités de votre centre.':next?'Votre prochaine séance est prévue le '+formatDate(next.start)+'.':'Retrouvez vos activités et vos formations ici.'}</p>
        <button onClick={() => role==='admin'?navigate(role,'reviews?status=pending'):next?openSession(next):navigate(role,role==='trainer'?'modules':'learning')}>
          {role==='admin'?'Voir les validations':next?'Voir ma séance':'Accéder à mon espace'} <Icon name="arrow" size={16}/></button></div><HeroArt/>
      </section>
      <section><div className="home-section-title"><h2>Accès rapides</h2></div>
        <div className="home-shortcuts">{shortcuts.map(([label,page,icon,count],i) => <button key={label} onClick={() => page?navigate(role,page):navigate('learner','catalogue')}>
          <span className={'home-shortcut-icon tone-'+i}><Icon name={icon} size={22}/></span><strong>{label}</strong><small>{count===null?'Ouvrir':count+' élément(s)'}</small>
        </button>)}</div></section>
      {role==='admin' ? <ActivityChart sessions={sessions}/> : <section className="home-list-panel">
        <div className="home-section-title"><h2>Prochaines séances</h2><button className="text-link" onClick={() => navigate(role,role==='trainer'?'sessions':'learning')}>Voir tout <Icon name="arrow" size={15}/></button></div>
        {upcoming.slice(0,4).map(s => <button className="home-session-row" key={s.id} onClick={() => openSession(s)}>
          <CourseArt title={moduleOf(s)?.title} domain={moduleOf(s)?.domain} image={moduleOf(s)?.image}/>
          <span><strong>{moduleOf(s)?.title || 'Formation'}</strong><small>{formatDate(s.start)}</small></span><StatusBadge state={sessionState(s)}/><Icon name="arrow" size={16}/>
        </button>)}
        {!upcoming.length && <p className="home-empty">Aucune séance à venir.</p>}
      </section>}
      {role==='admin' && <section className="home-list-panel"><div className="home-section-title"><h2>À valider</h2><button className="text-link" onClick={() => navigate(role,'reviews?status=pending')}>Contenus <Icon name="arrow" size={15}/></button></div>
        <button className="home-queue" onClick={() => navigate(role,'trainers?status=pending')}><Icon name="users"/><span>Formateurs en attente</span><strong>{data.trainers.filter(t => t.status==='pending').length}</strong></button>
        <button className="home-queue" onClick={() => navigate(role,'reviews?status=pending')}><Icon name="book"/><span>Modules en attente</span><strong>{data.modules.filter(m => m.status==='pending').length}</strong></button></section>}
    </div>
    <aside className="home-dashboard-side">
      <section className="home-side-panel"><div className="home-section-title"><h2>Calendrier</h2><div className="home-week-controls">
        <button aria-label="Semaine précédente" onClick={() => {setWeek(addDays(week,-7));setDay(null);}}>‹</button>
        <button aria-label="Semaine suivante" onClick={() => {setWeek(addDays(week,7));setDay(null);}}>›</button></div></div>
        <p className="home-month">{week.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</p>
        <div className="home-week">{days.map(d => <button key={d.toISOString()} aria-pressed={day?sameDay(d,day):sameDay(d,new Date())}
          onClick={() => setDay(day && sameDay(d,day)?null:d)}><small>{d.toLocaleDateString('fr-FR',{weekday:'short'})}</small><strong>{d.getDate()}</strong></button>)}</div>
        <div className="home-section-title"><h3>{day?'Séances du jour':'Cette semaine'}</h3>{day && <button className="text-link" onClick={() => setDay(null)}>Semaine</button>}</div>
        {weekSessions.slice(0,5).map(s => <button className="home-calendar-item" key={s.id} onClick={() => openSession(s)}><i/><span><strong>{moduleOf(s)?.title || 'Formation'}</strong><small>{formatDate(s.start)}</small></span></button>)}
        {!weekSessions.length && <p className="home-empty">Aucune séance sur cette période.</p>}
      </section>
      <section className="home-side-panel"><div className="home-section-title"><h2>{role==='admin'?'Formateurs':role==='trainer'?'Dernières inscriptions':'Ma progression QCM'}</h2></div>
        {role==='admin' ? data.trainers.slice(0,4).map(p => <button className="home-person" key={p.id} onClick={() => navigate(role,'trainers?person='+encodeURIComponent(p.id))}>
          <Avatar person={p} size={36}/><span><strong>{p.name}</strong><small>{p.specialty || 'Formateur'}</small></span></button>) :
          role==='trainer' ? data.registrations.filter(r => sessions.some(s => s.id===r.sessionId)).slice(-4).reverse().map(r => <div className="home-person" key={r.id}>
            <Avatar person={{name:r.name,email:r.email}} size={36}/><span><strong>{r.name}</strong><small>{moduleOf(sessions.find(s => s.id===r.sessionId))?.title}</small></span></div>) :
          <><p className="home-empty">{data.attempts.filter(a => ownRegs.some(r => r.id===a.registrationId)).length} résultat(s) enregistré(s)</p>
            <button className="text-link" onClick={() => navigate(role,'evaluations')}>Voir mes évaluations <Icon name="arrow" size={15}/></button></>}
      </section>
    </aside></div>
  </div>;
}
