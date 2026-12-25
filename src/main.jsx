import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, useLocation, useNavigate } from 'react-router-dom';
import './style.css';
import './forma-reference.css';
import { form, field, select, submit, card } from './ui.jsx';
import { io } from 'socket.io-client';
import { Presence } from './Presence.jsx';
import { Dashboard } from './Dashboard.jsx';
import { Shell } from './Shell.jsx';
import { Catalog } from './Catalog.jsx';
import { Access } from './Access.jsx';
import { PublicPages } from './PublicPages.jsx';
import { CourseArt } from './Artwork.jsx';
import { Home, PublicInfo } from './Home.jsx';
import { WorkspaceViews, DomainBreakdown } from './WorkspaceViews.jsx';
import { ImageField } from './ImageField.jsx';
import { QuizPlayer } from './QuizPlayer.jsx';
import { SessionPlanner } from './SessionPlanner.jsx';

const total = m => m.chapters.reduce((n,c) => n + c.items.reduce((s,i) => s + Number(i.minutes),0),0);
const time = n => `${Math.floor(n/60)} h ${String(n%60).padStart(2,'0')}`;
const date = d => new Date(d).toLocaleString('fr-FR', { dateStyle:'medium', timeStyle:'short' });
const status = { approved:'Validé', pending:'En attente', rejected:'Refusé' };
const modes = { both:'Hybride', onsite:'Présentiel', online:'À distance' };
const blankChapter = () => ({title:'',items:[{title:'',minutes:30}]});
const nav = { public:[['home','Accueil'],['catalogue','Formations'],['formateurs','Formateurs'],['about','À propos'],['contact','Contact']], admin:[['dashboard','Tableau de bord'],['users','Utilisateurs'],['reviews','Validations'],['domains','Domaines'],['sessions','Séances'],['statistics','Statistiques'],['settings','Paramètres']], trainer:[['dashboard','Tableau de bord'],['profile','Mon profil'],['modules','Mes modules'],['sessions','Mes séances'],['quizzes','Mes évaluations'],['presence','Présences'],['statistics','Mes statistiques'],['notifications','Notifications'],['settings','Paramètres']], learner:[['dashboard','Tableau de bord'],['learning','Mes inscriptions'],['evaluations','Mes évaluations'],['profile','Mon profil']] };
function App() {
  const location=useLocation(), navigateTo=useNavigate();
  const [,requestedRole,requestedPage]=location.pathname.split('/');
  const role=Object.hasOwn(nav,requestedRole) ? requestedRole : 'public';
  const page=nav[role].some(([p]) => p===requestedPage) ? requestedPage : nav[role][0][0];
  const [data,setData] = useState(null);
  const [message,setMessage] = useState(''), [error,setError] = useState('');
  const [identity,setIdentity] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('forma-profile') || 'null'); } catch { return null; }
  });
  const trainer=identity?.role==='trainer' ? identity.id : '';
  const registration=identity?.role==='learner' ? identity.id : '';
  const [draft,setDraft] = useState(null), [sessionModule,setSessionModule] = useState(''), [quizSession,setQuizSession] = useState('');
  const [quiet,setQuiet] = useState(() => localStorage.getItem('forma-reduced-motion')==='true');
  useEffect(() => {document.documentElement.classList.toggle('reduce-motion',quiet);localStorage.setItem('forma-reduced-motion',String(quiet));},[quiet]);
  const [questions,setQuestions] = useState([{text:'',options:['',''],correct:0,points:1}]);
  async function refresh() {
    const r = await fetch('/api/state');
    if (!r.ok) throw Error('API indisponible');
    setData(await r.json());
  }
  useEffect(() => {
    refresh().catch(e => setError(e.message));
    const socket=io();
    socket.on('connect', () => refresh().then(() => setError('')).catch(e => setError(e.message)));
    socket.on('state-changed', () => refresh().catch(e => setError(e.message)));
    return () => socket.disconnect();
  },[]);
  async function action(name,body) {
    setError(''); setMessage('');
    try {
      const r = await fetch('/api/actions/'+name,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const result = await r.json();
      if (!r.ok) throw Error(result.error);
      await refresh(); setMessage(name === 'attempt' ? `Score : ${result.score}/${result.max}` : 'Enregistré avec succès.');
      return result;
    } catch(e) { setError(e.message); return null; }
  }
  function navigate(r,p) { navigateTo('/'+r+'/'+p); setError(''); setMessage(''); setDraft(null); }
  function enter(person) {
    const trainerData=person.role==='trainer' ? data.trainers.find(t => t.id===person.id) : null;
    const next={...person,photo:trainerData?.photo || ''};
    sessionStorage.setItem('forma-profile',JSON.stringify(next));setIdentity(next);
    navigate(person.role,'dashboard');
  }
  function signOut() {sessionStorage.removeItem('forma-profile');setIdentity(null);navigate('public','catalogue');}
  function openAccount() {
    if (!identity) {navigateTo('/connexion');return;}
    navigate(identity.role,identity.role==='admin'?'dashboard':'profile');
  }
  useEffect(() => { setDraft(null); setError(''); setMessage(''); },[location.pathname]);
  const roleNames = {public:'Visiteur',admin:'Administrateur',trainer:'Formateur',learner:'Apprenant'};
  const trainerName = id => data?.trainers.find(t => t.id === id)?.name || 'Formateur';
  const moduleName = id => data?.modules.find(m => m.id === id)?.title || 'Module';
  function newModule(m) {
    setDraft(m ? structuredClone(m) : {title:'',description:'',trainerId:trainer,domain:'',specialty:'',chapters:[blankChapter()]});
  }
  function changeDraft(fn) { setDraft(old => { const copy=structuredClone(old); fn(copy); return copy; }); }
  if (!data) return <main>{error || 'Chargement…'}</main>;
  if (location.pathname==='/connexion') return <Access data={data} action={action} onAccess={enter} onBack={() => navigate('public','catalogue')}/>;
  if (role!=='public' && identity?.role!==role) return <Navigate to="/connexion" replace/>;
  const modules = data.modules.filter(m => m.trainerId === trainer);
  return <>
    <Shell role={role} page={page} nav={nav} navigate={navigate} identity={identity && {...identity, ...(identity.role==='trainer'?data.trainers.find(t => t.id===identity.id):identity.role==='learner'?data.learners.find(t => t.id===identity.id):{})}} openAccess={() => navigateTo('/connexion')} openAccount={openAccount} signOut={signOut}>
      {error && <p className="alert error">{error}</p>}{message && <p className="alert">{message}</p>}
      {role==='trainer' && page==='presence' && <>
        <Presence data={data} role={role} trainer={trainer} registration={registration} action={action}/>
      </>}
      {role==='learner' && <Presence data={data} role={role} trainer={trainer} registration={registration} action={action}/>}
      {page==='dashboard' && <Dashboard data={data} role={role} trainer={trainer} registration={registration} navigate={navigate}/>}
      {role==='admin' && page==='dashboard' && <DomainBreakdown data={data}/>}
      {['admin','trainer','learner'].includes(role) && ['users','sessions','statistics','notifications','evaluations'].includes(page) &&
        !(role==='trainer' && page==='sessions') && <WorkspaceViews data={data} role={role} page={page} trainer={trainer} registration={registration} navigate={navigate}/>}
      {page==='settings' && role!=='public' && <section className="panel"><h1>Paramètres</h1><label className="check"><input type="checkbox" checked={quiet} onChange={e => setQuiet(e.target.checked)}/> Réduire les animations</label></section>}
      {role==='public' && page==='home' && <Home data={data} open={id => navigateTo('/public/catalogue/'+id)} search={q => navigateTo('/public/catalogue?q='+encodeURIComponent(q))} catalog={() => navigate('public','catalogue')}/>}
      {role==='public' && ['formateurs','about','contact'].includes(page) && <PublicInfo data={data} page={page} action={action} openCatalog={() => navigate('public','catalogue')}/>}
      {role==='public' && ['domaines','sessions'].includes(page) && <PublicPages data={data} page={page}
        openDomain={name => navigateTo('/public/catalogue?domaine='+encodeURIComponent(name))}
        openCourse={id => navigateTo('/public/catalogue/'+id+'?onglet=seances')}/>}
      {role==='public' && page==='catalogue' && <Catalog data={data} moduleId={location.pathname.split('/')[3]}
        initialQuery={new URLSearchParams(location.search).get('q') || ''} initialDomain={new URLSearchParams(location.search).get('domaine') || ''}
        initialTab={new URLSearchParams(location.search).get('onglet')==='seances'?'sessions':'programme'}
        open={id => navigateTo('/public/catalogue/'+id)} back={() => navigate('public','catalogue')}
        error={error} message={message} goLearner={() => identity?.role==='learner'?navigate('learner','learning'):navigateTo('/connexion')}
        enroll={body => action('enroll',body)}/>}
      {role==='admin' && page==='domains' && <>
        <h1>Domaines de formation</h1>
        {form(b => action('domain',b),<>{field('Nom du domaine','name')}{field('Sous-domaines séparés par des virgules','children')}{submit('Ajouter')}</>)}
        <div className="grid">{data.domains.map(d => card(d.id,<><h3>{d.name}</h3>{form(b => action('domain',{...b,id:d.id}),<>{field('Sous-domaines','children','text',d.children.join(', '))}{submit('Mettre à jour')}</>)}</>))}</div>
      </>}
      {role==='admin' && page==='reviews' && <>
        <h1>Validations</h1><h2>Formateurs</h2>
        <div className="grid">{data.trainers.map(t => card(t.id,<><h3>{t.name}</h3><span className="tag">{status[t.status]}</span><p>{t.qualifications} · {t.specialty}</p>
          {t.status==='pending' && <div className="actions"><button onClick={() => action('trainer-review',{id:t.id,approve:true})}>Valider</button><button className="secondary" onClick={() => action('trainer-review',{id:t.id,approve:false})}>Refuser</button></div>}</>))}</div>
        <h2>Contenus pédagogiques</h2><div className="review-grid">{data.modules.map(m => <article className="course-card" key={m.id}>
          <CourseArt title={m.title} domain={m.domain} image={m.image}/><div className="course-body"><h3>{m.title}</h3><span className="tag">{status[m.status]}</span><p>{trainerName(m.trainerId)} · {time(total(m))}</p>
          {m.chapters.map((c,i) => <p key={i}><strong>{c.title}</strong> — {c.items.map(x => x.title+' ('+x.minutes+' min)').join(', ')}</p>)}
          <details className="detail"><summary>Historique des modifications</summary>{(m.history || []).map((h,i) => <p key={i}>{date(h.date)} · {h.label} {h.reason}</p>)}
            {!m.history?.length && <p>Aucun historique disponible.</p>}</details>
          {m.status==='pending' && <><button onClick={() => action('module-review',{id:m.id,approve:true})}>Valider</button>{form(b => action('module-review',{id:m.id,approve:false,reason:b.reason}),<>{field('Motif du refus','reason')}{submit('Refuser')}</>)}</>}</div></article>)}</div>
      </>}
      {role==='trainer' && <>
        {page==='profile' && <><div className="page-heading"><div className="section-kicker">ESPACE FORMATEUR</div><h1>Mon profil</h1><p>Gérez vos coordonnées personnelles.</p></div>
          {data.trainers.filter(t => t.id===trainer).map(t => <section className="panel profile-panel" key={t.id}>
            <div className="profile-summary"><span className="profile-initial">{t.name[0]}</span><div><h2>{t.name}</h2><p>{t.email} · {status[t.status]}</p></div></div>
            {form(b => action('profile-update',{...b,kind:'trainer',id:t.id}),<>
              <ImageField label="Photo de profil" value={t.photo} onChange={photo => action('profile-update',{kind:'trainer',id:t.id,name:t.name,phone:t.phone,photo})}/>
              {field('Nom et prénom','name','text',t.name)}<label>Adresse e-mail<input value={t.email} readOnly/></label>{field('Téléphone','phone','tel',t.phone)}
              <label>Qualifications et expériences<textarea name="qualifications" defaultValue={t.qualifications}/></label>
              <label>Spécialité<select name="specialty" defaultValue={t.specialty}>{data.domains.flatMap(d => d.children).map(s => <option key={s}>{s}</option>)}</select></label>
              {submit('Enregistrer les modifications')}
            </>)}
          </section>)}
        </>}
        {page==='modules' && <><div className="section-heading page-heading"><div><div className="section-kicker">PÉDAGOGIE</div><h1>Mes modules</h1><p>Présentez et structurez vos programmes.</p></div>
          <button disabled={!data.trainers.some(t => t.id===trainer && t.status==='approved')} onClick={() => newModule()}>Créer un module</button></div>
          {!data.trainers.some(t => t.id===trainer && t.status==='approved') && <p className="alert">Votre profil doit être validé avant de proposer un module.</p>}
          <div className="course-grid">{modules.map((m,i) => <article className="course-card" key={m.id}>
            <CourseArt domain={m.domain} index={i}/><div className="course-body">
              <span className="tag">{status[m.status]}</span><h3>{m.title}</h3>
              <p>{m.description || 'Au programme : ' + m.chapters.map(c => c.title).join(' · ')}</p>
              <div className="course-bottom"><span>{m.chapters.length} chapitre(s) · {time(total(m))}</span><button className="secondary" onClick={() => newModule(m)}>Modifier</button></div>
              {m.reason && <p>{m.reason}</p>}
            </div></article>)}</div>
          {draft && <div className="editor-overlay"><section className="editor-dialog" role="dialog" aria-modal="true" aria-label="Éditeur de module"><h2>Éditeur de module</h2>
            {error && <p className="alert error">{error}</p>}
            <ImageField label="Image du module" value={draft.image} onChange={image => changeDraft(d => d.image=image)}/>
            <label>Titre<input value={draft.title} onChange={e => changeDraft(d => d.title=e.target.value)}/></label>
            <label>Description du module<textarea value={draft.description || ''} placeholder="Décrivez ce que les apprenants vont acquérir…" onChange={e => changeDraft(d => d.description=e.target.value)}/></label>
            <label>Domaine<select value={draft.domain} onChange={e => changeDraft(d => {d.domain=e.target.value;d.specialty='';})}><option value="">Choisir un domaine</option>{data.domains.map(d => <option key={d.id}>{d.name}</option>)}</select></label>
            <label>Sous-domaine<select value={draft.specialty} onChange={e => changeDraft(d => d.specialty=e.target.value)}><option value="">Choisir un sous-domaine</option>{(data.domains.find(d => d.name===draft.domain)?.children || []).map(c => <option key={c}>{c}</option>)}</select></label>
            {draft.chapters.map((c,i) => <div className="detail" key={i}>
              <strong>Durée du chapitre · {time(c.items.reduce((n,it) => n+Number(it.minutes),0))}</strong>
              <label>Chapitre {i+1}<input value={c.title} onChange={e => changeDraft(d => d.chapters[i].title=e.target.value)}/></label>
              {c.items.map((it,j) => <div className="row" key={j}>
                <label>Élément<input value={it.title} onChange={e => changeDraft(d => d.chapters[i].items[j].title=e.target.value)}/></label>
                <label>Minutes<input type="number" min="1" value={it.minutes} onChange={e => changeDraft(d => d.chapters[i].items[j].minutes=Number(e.target.value))}/></label>
                <button className="secondary" onClick={() => changeDraft(d => d.chapters[i].items.splice(j,1))}>Retirer</button>
              </div>)}
              <button className="secondary" onClick={() => changeDraft(d => d.chapters[i].items.push({title:'',minutes:30}))}>Ajouter un élément</button>
              <button className="secondary" onClick={() => changeDraft(d => d.chapters.splice(i,1))}>Retirer le chapitre</button>
            </div>)}
            <p>Durée totale · {time(total(draft))}</p><div className="actions">
              <button className="secondary" onClick={() => changeDraft(d => d.chapters.push(blankChapter()))}>Ajouter un chapitre</button>
              <button onClick={async () => {if(await action('module',{...draft,trainerId:trainer})) setDraft(null);}}>Soumettre à validation</button>
              <button className="secondary" onClick={() => setDraft(null)}>Annuler</button>
            </div></section></div>}
        </>}
        {page==='sessions' && <SessionPlanner data={data} modules={modules} action={action}/>}
        {page==='quizzes' && <><h1>QCM et résultats</h1>
          <label>Séance<select value={quizSession} onChange={e => setQuizSession(e.target.value)}><option value="">Choisir</option>
            {data.sessions.filter(s => modules.some(m => m.id===s.moduleId)).map(s => <option key={s.id} value={s.id}>{moduleName(s.moduleId)} · {date(s.start)}</option>)}
          </select></label>
          {questions.map((q,i) => <section className="detail" key={i}>
            <label>Question {i+1}<input value={q.text} onChange={e => setQuestions(old => old.map((x,j) => i===j?{...x,text:e.target.value}:x))}/></label>
            {q.options.map((o,j) => <label key={j}>Réponse {j+1}<input value={o} onChange={e => setQuestions(old => old.map((x,k) => i===k?{...x,options:x.options.map((v,l) => j===l?e.target.value:v)}:x))}/></label>)}
            <button className="secondary" onClick={() => setQuestions(old => old.map((x,j) => i===j?{...x,options:[...x.options,'']}:x))}>Ajouter une proposition</button>
            <label>Bonne réponse<select value={q.correct} onChange={e => setQuestions(old => old.map((x,j) => i===j?{...x,correct:Number(e.target.value)}:x))}>{q.options.map((_,j) => <option key={j} value={j}>Réponse {j+1}</option>)}</select></label>
            <label>Points<input type="number" min="1" value={q.points} onChange={e => setQuestions(old => old.map((x,j) => i===j?{...x,points:Number(e.target.value)}:x))}/></label>
          </section>)}
          <div className="actions"><button className="secondary" onClick={() => setQuestions(old => [...old,{text:'',options:['',''],correct:0,points:1}])}>Ajouter une question</button>
            <button onClick={async () => {if(await action('quiz',{sessionId:quizSession,questions})) setQuestions([{text:'',options:['',''],correct:0,points:1}]);}}>Publier le QCM</button></div>
          <h2>Résultats</h2>{data.attempts.filter(a => data.quizzes.some(q => q.id===a.quizId && data.sessions.some(s => s.id===q.sessionId && modules.some(m => m.id===s.moduleId)))).map(a => <p key={a.id}>{data.registrations.find(r => r.id===a.registrationId)?.name} · {a.score}/{a.max}</p>)}
        </>}
      </>}
      {role==='learner' && page==='profile' && <>
        <div className="page-heading"><div className="section-kicker">ESPACE APPRENANT</div><h1>Mon profil</h1><p>Gérez vos coordonnées personnelles.</p></div>
        {data.learners.filter(r => r.id===registration).map(r => <section className="panel profile-panel" key={r.id}>
          <div className="profile-summary"><span className="profile-initial">{r.name[0]}</span><div><h2>{r.name}</h2><p>{r.email}</p></div></div>
          {form(b => action('profile-update',{...b,kind:'learner',id:r.id}),<>
            {field('Nom complet','name','text',r.name)}{field('Téléphone','phone','tel',r.phone)}{submit('Enregistrer mon profil')}
          </>)}
        </section>)}
      </>}
      {role==='learner' && page==='learning' && <>
        <div className="page-heading"><div className="section-kicker">ESPACE APPRENANT</div><h1>Mes inscriptions</h1><p>Retrouvez les programmes de vos séances.</p></div>
        {data.registrations.filter(r => r.email===data.learners.find(x => x.id===registration)?.email).map(r => {
          const s=data.sessions.find(x => x.id===r.sessionId);
          if (!s) return null;
          const ended=Date.now()>=Date.parse(s.end);
          const rating=data.ratings.find(x => x.registrationId===r.id);
          const attended=data.onsiteAttendance?.includes(r.id) || data.attendanceRounds?.some(round => round.responses[r.id]);
          const module=data.modules.find(m => m.id===s.moduleId);
          const elements=s.elements || (module?.chapters || []).flatMap((c,i) => s.chapters.includes(i) ? c.items.map((_,j) => ({chapter:i,item:j})) : []);
          return <section className="panel" key={r.id}><h2>{moduleName(s.moduleId)}</h2><p>{date(s.start)} · {modes[r.mode]}</p>
            <h3>Programme de la séance</h3>
            <ul>{elements.map((e,i) => {const item=module?.chapters[e.chapter]?.items[e.item];return item ? <li key={i}>{item.title} · {item.minutes} min</li> : null;})}</ul>
            <h3>Évaluer la séance</h3>{rating ? <p>Note enregistrée · {rating.stars}/5</p> : ended && !attended ? <p>La participation doit être confirmée par le suivi de présence.</p> : ended ? form(b => action('rate',{registrationId:r.id,stars:Number(b.stars),comment:b.comment}),<>
              <fieldset><legend>Note</legend>{[1,2,3,4,5].map(n => <label className="check" key={n}><input type="radio" name="stars" value={n} required/>{'★'.repeat(n)} ({n}/5)</label>)}</fieldset><label>Commentaire facultatif<input name="comment"/></label>{submit('Évaluer')}</>) : <p>Disponible après la fin de la séance.</p>}
            <h3>Évaluations des apprenants</h3><p>Moyenne · {(() => {const a=data.ratings.filter(x => x.sessionId===s.id);return a.length?(a.reduce((n,x) => n+x.stars,0)/a.length).toFixed(1)+' / 5':'Aucune note';})()}</p>
            {data.quizzes.filter(q => q.sessionId===s.id).map(q => {
              const attempt=data.attempts.find(a => a.quizId===q.id && a.registrationId===r.id);
              return <QuizPlayer key={q.id} quiz={q} registration={r.id} attempt={attempt} action={action}/>;
            })}
          </section>;
        })}
      </>}
    </Shell>
  </>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
