import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import './style.css';
import { form, field, select, submit, card } from './ui.jsx';
import { io } from 'socket.io-client';
import { Presence } from './Presence.jsx';
import { Dashboard } from './Dashboard.jsx';

const total = m => m.chapters.reduce((n,c) => n + c.items.reduce((s,i) => s + Number(i.minutes),0),0);
const time = n => `${Math.floor(n/60)} h ${String(n%60).padStart(2,'0')}`;
const date = d => new Date(d).toLocaleString('fr-FR', { dateStyle:'medium', timeStyle:'short' });
const status = { approved:'Validé', pending:'En attente', rejected:'Refusé' };
const modes = { both:'Hybride', onsite:'Présentiel', online:'À distance' };
const blankChapter = () => ({title:'',items:[{title:'',minutes:30}]});
const nav = { public:[['catalogue','Catalogue']], admin:[['dashboard','Tableau de bord'],['reviews','Validations'],['domains','Domaines']], trainer:[['dashboard','Tableau de bord'],['profile','Profil'],['modules','Modules'],['sessions','Séances'],['quizzes','QCM et résultats'],['presence','Présences']], learner:[['dashboard','Tableau de bord'],['learning','Mes inscriptions']] };
function App() {
  const location=useLocation(), navigateTo=useNavigate();
  const [,requestedRole,requestedPage]=location.pathname.split('/');
  const role=Object.hasOwn(nav,requestedRole) ? requestedRole : 'public';
  const page=nav[role].some(([p]) => p===requestedPage) ? requestedPage : nav[role][0][0];
  const [data,setData] = useState(null);
  const [message,setMessage] = useState(''), [error,setError] = useState(''), [trainer,setTrainer] = useState('t1');
  const [registration,setRegistration] = useState(''), [selected,setSelected] = useState(null);
  const [query,setQuery] = useState(''), [domain,setDomain] = useState(''), [specialty,setSpecialty] = useState('');
  const [modeFilter,setModeFilter] = useState(''), [priceFilter,setPriceFilter] = useState(''), [dateFilter,setDateFilter] = useState(''), [trainerFilter,setTrainerFilter] = useState('');
  const [draft,setDraft] = useState(null), [sessionModule,setSessionModule] = useState(''), [quizSession,setQuizSession] = useState('');
  const [questions,setQuestions] = useState([{text:'',options:['',''],correct:0,points:1}]);
  async function refresh() {
    const r = await fetch('/api/state');
    if (!r.ok) throw Error('API indisponible');
    setData(await r.json());
  }
  useEffect(() => {
    refresh().catch(e => setError(e.message));
    const socket=io();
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
  function navigate(r,p) { navigateTo('/'+r+'/'+p); setSelected(null); setError(''); setMessage(''); setDraft(null); }
  useEffect(() => { setSelected(null); setDraft(null); setError(''); setMessage(''); },[location.pathname]);
  const roleNames = {public:'Visiteur',admin:'Administrateur',trainer:'Formateur',learner:'Apprenant'};
  const trainerName = id => data?.trainers.find(t => t.id === id)?.name || 'Formateur';
  const moduleName = id => data?.modules.find(m => m.id === id)?.title || 'Module';
  function newModule(m) {
    setDraft(m ? structuredClone(m) : {title:'',trainerId:trainer,domain:data.domains[0]?.name || '',specialty:data.domains[0]?.children[0] || '',chapters:[blankChapter()]});
  }
  function changeDraft(fn) { setDraft(old => { const copy=structuredClone(old); fn(copy); return copy; }); }
  if (!data) return <main>{error || 'Chargement…'}</main>;
  const modules = data.modules.filter(m => m.trainerId === trainer);
  const sessionMatches = s => (!modeFilter || s.mode === modeFilter || s.mode === 'both') && (!priceFilter || s.price <= Number(priceFilter)) && (!dateFilter || s.start.slice(0,10) === dateFilter) && (!trainerFilter || data.modules.find(m => m.id === s.moduleId)?.trainerId === trainerFilter);
  const hasSessionFilter = Boolean(modeFilter || priceFilter || dateFilter || trainerFilter);
  const publicModules = data.modules.filter(m => m.status === 'approved' && (!domain || m.domain === domain) && (!specialty || m.specialty === specialty) && (m.title+' '+m.domain+' '+m.specialty).toLowerCase().includes(query.toLowerCase()) && (!hasSessionFilter || data.sessions.some(s => s.moduleId===m.id && sessionMatches(s))));
  return <>
    <header><div className="brand"><span>F</span><div>Forma<small>Centre de formation</small></div></div><div className="role"><label>Vue de démonstration<select value={role} onChange={e => navigate(e.target.value,nav[e.target.value][0][0])}>{Object.entries(roleNames).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></label></div></header>
    <nav>{nav[role].map(([p,l]) => <button key={p} className={page===p?'active':''} onClick={() => navigate(role,p)}>{l}</button>)}</nav>
    <main>
      {error && <p className="alert error">{error}</p>}{message && <p className="alert">{message}</p>}
      {role==='trainer' && <label className="switch">Formateur sélectionné<select value={trainer} onChange={e => {setTrainer(e.target.value);setDraft(null);}}>{data.trainers.map(t => <option key={t.id} value={t.id}>{t.name} · {status[t.status]}</option>)}</select></label>}
      {role==='trainer' && page==='presence' && <>
        <Presence data={data} role={role} trainer={trainer} registration={registration} action={action}/>
      </>}
      {role==='learner' && <Presence data={data} role={role} trainer={trainer} registration={registration} action={action}/>}
      {page==='dashboard' && <Dashboard data={data} role={role} trainer={trainer} registration={registration} setRegistration={setRegistration} navigate={navigate}/>}
      {role === 'public' && <>
        <section className="hero"><div className="eyebrow">CATALOGUE DES FORMATIONS</div><h1>Apprenez à votre rythme.</h1><p>Découvrez les programmes et inscrivez-vous aux prochaines séances.</p></section>
        <section className="filters">
          <label>Recherche<input value={query} onChange={e => setQuery(e.target.value)} placeholder="React, management…"/></label>
          <label>Domaine<select value={domain} onChange={e => {setDomain(e.target.value);setSpecialty('');}}><option value="">Tous</option>{data.domains.map(d => <option key={d.id}>{d.name}</option>)}</select></label>
          <label>Sous-domaine<select value={specialty} onChange={e => setSpecialty(e.target.value)}><option value="">Tous</option>{data.domains.filter(d => !domain || d.name===domain).flatMap(d => d.children).map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Mode<select value={modeFilter} onChange={e => setModeFilter(e.target.value)}><option value="">Tous</option>{Object.entries(modes).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>Prix maximum (DH)<input type="number" min="0" value={priceFilter} onChange={e => setPriceFilter(e.target.value)}/></label>
          <label>Date<input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}/></label>
          <label>Formateur<select value={trainerFilter} onChange={e => setTrainerFilter(e.target.value)}><option value="">Tous</option>{data.trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        </section>
        <h2>Formations disponibles</h2><div className="grid">{publicModules.map(m => card(m.id, <>
          <span className="tag">{m.domain} · {m.specialty}</span><h3>{m.title}</h3><p>{trainerName(m.trainerId)} · {time(total(m))}</p>
          <button onClick={() => setSelected(selected===m.id?null:m.id)}>Voir le programme</button>
          {selected===m.id && <div className="detail">{m.chapters.map((c,i) => <div key={i}><strong>{c.title} · {time(c.items.reduce((n,it) => n+Number(it.minutes),0))}</strong><ul>{c.items.map((it,j) => <li key={j}>{it.title} · {it.minutes} min</li>)}</ul></div>)}</div>}
          {data.sessions.filter(s => s.moduleId===m.id && sessionMatches(s)).map(s => <div className="detail" key={s.id}><strong>{date(s.start)}</strong><p>{modes[s.mode]} · {s.minutes} min · {s.price} DH · {s.capacity-data.registrations.filter(r => r.sessionId===s.id).length} places</p>
            {(() => {const ratings=data.ratings.filter(r => r.sessionId===s.id);return ratings.length ? <p>Note moyenne · {(ratings.reduce((n,r) => n+r.stars,0)/ratings.length).toFixed(1)} / 5</p> : null;})()}
            {form(async b => {const r=await action('enroll',{...b,sessionId:s.id}); if(r) setRegistration(data.learners.find(p => p.email===r.email)?.id || r.id);},<>
              {field('Nom complet','name')}{field('E-mail','email','email')}{field('Téléphone','phone','tel')}
              {select('Participation','mode',Object.entries(modes).filter(([k]) => k!=='both' && (s.mode==='both' || s.mode===k)))}
              {submit('S’inscrire')}</>)}
          </div>)}
        </>))}</div>{!publicModules.length && <p>Aucun résultat.</p>}
      </>}
      {role==='admin' && page==='domains' && <>
        <h1>Domaines de formation</h1>
        {form(b => action('domain',b),<>{field('Nom du domaine','name')}{field('Sous-domaines séparés par des virgules','children')}{submit('Ajouter')}</>)}
        <div className="grid">{data.domains.map(d => card(d.id,<><h3>{d.name}</h3>{form(b => action('domain',{...b,id:d.id}),<>{field('Sous-domaines','children','text',d.children.join(', '))}{submit('Mettre à jour')}</>)}</>))}</div>
      </>}
      {role==='admin' && page==='reviews' && <>
        <h1>Validations</h1><h2>Formateurs</h2>
        <div className="grid">{data.trainers.map(t => card(t.id,<><h3>{t.name}</h3><span className="tag">{status[t.status]}</span><p>{t.qualifications} · {t.specialty}</p>
          {t.status==='pending' && <div className="actions"><button onClick={() => action('trainer-review',{id:t.id,approve:true})}>Valider</button><button className="secondary" onClick={() => action('trainer-review',{id:t.id,approve:false})}>Refuser</button></div>}</>))}</div>
        <h2>Contenus pédagogiques</h2><div className="grid">{data.modules.map(m => card(m.id,<><h3>{m.title}</h3><span className="tag">{status[m.status]}</span><p>{trainerName(m.trainerId)} · {time(total(m))}</p>
          {m.chapters.map((c,i) => <p key={i}><strong>{c.title}</strong> — {c.items.map(x => x.title+' ('+x.minutes+' min)').join(', ')}</p>)}
          {m.status==='pending' && <><button onClick={() => action('module-review',{id:m.id,approve:true})}>Valider</button>{form(b => action('module-review',{id:m.id,approve:false,reason:b.reason}),<>{field('Motif du refus','reason')}{submit('Refuser')}</>)}</>}</>))}</div>
      </>}
      {role==='trainer' && <>
        {page==='profile' && <><h1>Espace formateur</h1><p>Créer un profil pour le soumettre à l’administrateur.</p>
          {data.trainers.filter(t => t.id===trainer).map(t => <section className="panel" key={t.id}>
            <h2>Mon profil</h2><p>{t.email} · {status[t.status]}</p>
            {form(b => action('profile-update',{...b,kind:'trainer',id:t.id}),<>
              {field('Nom et prénom','name','text',t.name)}{field('Téléphone','phone','tel',t.phone)}{submit('Enregistrer mon profil')}
            </>)}
          </section>)}
          <h2>Créer un autre profil</h2>
          {form(async (b,el) => {
            const file=el.elements.photo.files[0];
            if (file && file.size>500000) {setError('Photo limitée à 500 Ko');return;}
            if(file) b.photo=await new Promise(resolve => {const reader=new FileReader();reader.onload=() => resolve(reader.result);reader.readAsDataURL(file);});
            else delete b.photo;
            const r=await action('trainer',b); if(r) el.reset();
          },<>{field('Nom et prénom','name')}{field('E-mail','email','email')}{field('Téléphone','phone','tel')}{field('Qualifications et expérience','qualifications')}{field('Spécialité','specialty')}<label>Photo (facultative, 500 Ko max)<input type="file" name="photo" accept="image/*"/></label>{submit('Soumettre le profil')}</>)}</>}
        {page==='modules' && <><h1>Modules pédagogiques</h1>
          <button onClick={() => newModule()}>Créer un module</button>
          <div className="grid">{modules.map(m => card(m.id,<><h3>{m.title}</h3><p>{status[m.status]} · {time(total(m))}</p>{m.reason && <p>{m.reason}</p>}<button onClick={() => newModule(m)}>Modifier</button></>))}</div>
          {draft && <section className="panel"><h2>Éditeur de module</h2>
            <label>Titre<input value={draft.title} onChange={e => changeDraft(d => d.title=e.target.value)}/></label>
            <label>Domaine<select value={draft.domain} onChange={e => changeDraft(d => {d.domain=e.target.value;d.specialty=data.domains.find(x => x.name===d.domain)?.children[0] || '';})}>{data.domains.map(d => <option key={d.id}>{d.name}</option>)}</select></label>
            <label>Sous-domaine<select value={draft.specialty} onChange={e => changeDraft(d => d.specialty=e.target.value)}>{(data.domains.find(d => d.name===draft.domain)?.children || []).map(c => <option key={c}>{c}</option>)}</select></label>
            {draft.chapters.map((c,i) => <div className="detail" key={i}>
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
            </div></section>}
        </>}
        {page==='sessions' && <><h1>Planifier une séance</h1>
            {form(b => {
              const m=data.modules.find(x => x.id===b.moduleId);
              const elements=(m?.chapters || []).flatMap((c,i) => c.items.flatMap((_,j) => b['item-'+i+'-'+j] ? [{chapter:i,item:j}] : []));
              action('session',{...b,elements,chapters:[...new Set(elements.map(x => x.chapter))]});
            },<>
            <label>Module validé<select name="moduleId" required value={sessionModule} onChange={e => setSessionModule(e.target.value)}><option value="">Choisir</option>{modules.filter(m => m.status==='approved').map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
            {field('Date et heure','start','datetime-local')}{field('Durée en minutes','minutes','number','180',{min:1})}{field('Tarif (DH)','price','number','250',{min:0})}{field('Places','capacity','number','20',{min:1})}
            {data.modules.find(m => m.id===sessionModule)?.chapters.map((c,i) => <fieldset key={i}><legend>{c.title}</legend>
              {c.items.map((it,j) => <label className="check" key={j}><input type="checkbox" name={'item-'+i+'-'+j} defaultChecked/>{it.title} · {it.minutes} min</label>)}
            </fieldset>)}
            {select('Mode','mode',Object.entries(modes))}{submit('Créer la séance')}</>)}
          <h2>Séances du formateur</h2>{data.sessions.filter(s => modules.some(m => m.id===s.moduleId)).map(s => card(s.id,<><h3>{moduleName(s.moduleId)}</h3><p>{date(s.start)} · {s.minutes} min · {modes[s.mode]}</p></>))}
        </>}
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
      {role==='learner' && <>
        <h1>Mes inscriptions</h1><p>Sélectionnez une inscription pour explorer le parcours apprenant.</p>
        <label>Profil apprenant<select value={registration} onChange={e => setRegistration(e.target.value)}><option value="">Choisir</option>
          {data.learners.map(r => <option key={r.id} value={r.id}>{r.name} · {r.email}</option>)}
        </select></label>
        {data.learners.filter(r => r.id===registration).map(r => <section className="panel" key={'profile-'+r.id}>
          <h2>Mon profil</h2><p>{r.email}</p>
          {form(b => action('profile-update',{...b,kind:'learner',id:r.id}),<>
            {field('Nom complet','name','text',r.name)}{field('Téléphone','phone','tel',r.phone)}{submit('Enregistrer mon profil')}
          </>)}
        </section>)}
        <details className="panel"><summary>Créer un profil apprenant</summary>
          {form(async (b,el) => {const p=await action('learner-create',b);if(p){setRegistration(p.id);el.reset();}},<>
            {field('Nom complet','name')}{field('E-mail','email','email')}{field('Téléphone','phone','tel')}{submit('Créer mon profil')}
          </>)}
        </details>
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
              return <div className="detail" key={q.id}>{attempt ? <p>Score · {attempt.score}/{attempt.max}</p> : form(b => action('attempt',{quizId:q.id,registrationId:r.id,answers:q.questions.map((_,i) => Number(b['q'+i]))}),<>
                {q.questions.map((item,i) => <div key={i}><strong>{item.text} · {item.points} pt</strong>{select('Réponse','q'+i,item.options.map((o,j) => [String(j),o]))}</div>)}
                {submit('Corriger le QCM')}</>)}</div>;
            })}
          </section>;
        })}
      </>}
    </main>
    <footer>Forma · Projet pédagogique · Mode démonstration</footer>
  </>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
