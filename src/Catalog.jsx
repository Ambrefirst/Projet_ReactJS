import React, { useEffect, useState } from 'react';
import { Icon } from './Icons.jsx';
import { CourseArt, HeroArt } from './Artwork.jsx';
import { form, field, select, submit } from './ui.jsx';

const total=m => m.chapters.reduce((n,c) => n+c.items.reduce((s,i) => s+Number(i.minutes),0),0);
const duration=n => `${Math.floor(n/60)} h ${String(n%60).padStart(2,'0')}`;
const date=d => new Date(d).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'});
const modes={both:'Hybride',onsite:'Présentiel',online:'À distance'};

export function Catalog({data,moduleId,initialDomain='',initialTab='programme',open,back,enroll,error,message,goLearner}) {
  const [query,setQuery]=useState(''), [domain,setDomain]=useState(initialDomain), [specialty,setSpecialty]=useState('');
  const [mode,setMode]=useState(''), [price,setPrice]=useState(''), [day,setDay]=useState(''), [trainer,setTrainer]=useState('');
  const [filters,setFilters]=useState(false), [tab,setTab]=useState('programme'), [booking,setBooking]=useState(null), [booked,setBooked]=useState(false);
  useEffect(() => {setTab(initialTab);setBooking(null);setBooked(false);},[moduleId,initialTab]);
  useEffect(() => {setDomain(initialDomain);setSpecialty('');},[initialDomain]);
  useEffect(() => {
    if (!booking) return;
    const key=e => {if(e.key==='Escape') setBooking(null);};
    window.addEventListener('keydown',key);
    return () => window.removeEventListener('keydown',key);
  },[booking]);
  const trainerName=id => data.trainers.find(t => t.id===id)?.name || 'Formateur';
  const sessionsFor=id => data.sessions.filter(s => s.moduleId===id).sort((a,b) => Date.parse(a.start)-Date.parse(b.start));
  const matches=s => (!mode || s.mode===mode || s.mode==='both') && (!price || s.price<=Number(price)) && (!day || s.start.slice(0,10)===day) && (!trainer || data.modules.find(m => m.id===s.moduleId)?.trainerId===trainer);
  const modules=data.modules.filter(m => m.status==='approved' && (!domain || m.domain===domain) && (!specialty || m.specialty===specialty)
    && (m.title+' '+m.domain+' '+m.specialty).toLowerCase().includes(query.toLowerCase())
    && (!(mode || price || day || trainer) || sessionsFor(m.id).some(matches)));
  const selected=data.modules.find(m => m.id===moduleId && m.status==='approved');
  function reset() {setQuery('');setDomain('');setSpecialty('');setMode('');setPrice('');setDay('');setTrainer('');}
  const rating=id => {
    const ratings=data.ratings.filter(r => r.sessionId===id);
    return ratings.length ? (ratings.reduce((n,r) => n+r.stars,0)/ratings.length).toFixed(1)+'/5' : null;
  };
  if (moduleId && !selected) return <section className="empty"><Icon name="book" size={28}/><h1>Formation indisponible</h1><button onClick={back}>Retour au catalogue</button></section>;
  return <>
    {moduleId ? <>
      <button className="text-button" onClick={back}><Icon name="back" size={17}/> Retour au catalogue</button>
      <section className="course-heading">
        <div><span className="tag">{selected.domain} · {selected.specialty}</span><h1>{selected.title}</h1>
          {selected.description && <p>{selected.description}</p>}
          <div className="course-meta"><span><Icon name="user" size={16}/> {trainerName(selected.trainerId)}</span><span><Icon name="clock" size={16}/> {duration(total(selected))}</span></div>
        </div><CourseArt domain={selected.domain} index={data.modules.indexOf(selected)}/>
      </section>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab==='programme'} onClick={() => setTab('programme')}>Programme</button>
        <button role="tab" aria-selected={tab==='sessions'} onClick={() => setTab('sessions')}>Séances <span>{sessionsFor(selected.id).length}</span></button>
      </div>
      {tab==='programme' && <section className="chapter-list">
        {selected.chapters.map((c,i) => <article className="chapter" key={i}>
          <span className="chapter-number">{String(i+1).padStart(2,'0')}</span><div><h3>{c.title}</h3>
            <ul>{c.items.map((it,j) => <li key={j}><span>{it.title}</span><small>{it.minutes} min</small></li>)}</ul></div>
        </article>)}
      </section>}
      {tab==='sessions' && <section className="session-list">
        {sessionsFor(selected.id).map(s => <article className="session-row" key={s.id}>
          <span className="session-icon"><Icon name="calendar"/></span>
          <div><h3>{date(s.start)}</h3><p>{modes[s.mode]} · {s.minutes} min · {s.price} DH</p>
            <small>{s.capacity-data.registrations.filter(r => r.sessionId===s.id).length} places disponibles {rating(s.id) && '· '+rating(s.id)}</small></div>
          {Date.parse(s.end)<=Date.now() ? <span className="tag">Terminée</span> :
            <button onClick={() => {setBooking(s);setBooked(false);}}>S’inscrire</button>}
        </article>)}
        {!sessionsFor(selected.id).length && <p className="empty">Aucune séance planifiée.</p>}
      </section>}
    </> : <>
      <section className="catalog-hero">
        <div className="hero-copy"><div className="hero-kicker"><Icon name="spark" size={15}/> CATALOGUE DES FORMATIONS</div>
          <h1>Apprenez. Progressez.<br/>Réussissez.</h1>
          <p>Découvrez nos formations en présentiel et à distance, et avancez à votre rythme.</p>
          <button className="hero-button" onClick={() => document.getElementById('formations')?.scrollIntoView({block:'start'})}>Explorer les formations <Icon name="arrow" size={17}/></button>
        </div><HeroArt/>
      </section>
      <section id="formations" className="catalog-section">
        <div className="section-heading"><div><div className="section-kicker">EXPLORER</div><h2>Formations disponibles</h2></div><span className="count-pill">{modules.length} formation{modules.length!==1?'s':''}</span></div>
        <div className="catalog-toolbar">
          <label className="search-box"><Icon name="search" size={19}/><input aria-label="Rechercher une formation" placeholder="Rechercher une formation…" value={query} onChange={e => setQuery(e.target.value)}/></label>
          <button className={'filter-button '+(filters?'is-active':'')} onClick={() => setFilters(!filters)} aria-expanded={filters}><Icon name="filter" size={18}/> Filtres</button>
        </div>
        <div className="chips" aria-label="Domaines">
          <button className={!domain?'selected':''} onClick={() => {setDomain('');setSpecialty('');}}>Tous les domaines</button>
          {data.domains.map(d => <button className={domain===d.name?'selected':''} key={d.id} onClick={() => {setDomain(d.name);setSpecialty('');}}>{d.name}</button>)}
        </div>
        {filters && <div className="filter-panel">
          <label>Sous-domaine<select value={specialty} onChange={e => setSpecialty(e.target.value)}><option value="">Tous</option>{data.domains.filter(d => !domain || d.name===domain).flatMap(d => d.children).map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Mode<select value={mode} onChange={e => setMode(e.target.value)}><option value="">Tous</option>{Object.entries(modes).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>Prix maximum (DH)<input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)}/></label>
          <label>Date<input type="date" value={day} onChange={e => setDay(e.target.value)}/></label>
          <label>Formateur<select value={trainer} onChange={e => setTrainer(e.target.value)}><option value="">Tous</option>{data.trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
          <button className="secondary" onClick={reset}>Réinitialiser</button>
        </div>}
        <div className="course-grid">{modules.map(m => <article className="course-card" key={m.id}>
          <CourseArt domain={m.domain} index={data.modules.indexOf(m)}/>
          <div className="course-body"><span className="tag">{m.specialty}</span><h3>{m.title}</h3>
            {m.description && <p>{m.description}</p>}
            <p className="course-trainer"><Icon name="user" size={15}/> {trainerName(m.trainerId)}</p>
            <div className="course-bottom"><span><Icon name="clock" size={16}/> {duration(total(m))}</span><button className="round-button" onClick={() => open(m.id)} aria-label={'Voir '+m.title}><Icon name="arrow" size={18}/></button></div>
          </div>
        </article>)}</div>
        {!modules.length && <div className="empty"><Icon name="search" size={26}/><h3>Aucune formation trouvée</h3><p>Modifiez vos filtres pour élargir la recherche.</p><button className="secondary" onClick={reset}>Réinitialiser</button></div>}
      </section>
    </>}
    {booking && <div className="modal-backdrop" onMouseDown={e => {if(e.target===e.currentTarget) setBooking(null);}}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <div className="modal-heading"><div><div className="section-kicker">INSCRIPTION</div><h2 id="booking-title">Réserver une place</h2></div><button className="secondary" onClick={() => setBooking(null)} aria-label="Fermer">Fermer</button></div>
        <p>{date(booking.start)} · {booking.price} DH</p>
        {error && <p className="alert error">{error}</p>}
        {booked ? <><p className="alert">Inscription enregistrée.</p><button onClick={goLearner}>Voir mon espace</button></> :
          form(async b => {if(await enroll({...b,sessionId:booking.id})) setBooked(true);},<>
            {field('Nom complet','name')}{field('E-mail','email','email')}{field('Téléphone','phone','tel')}
            {select('Participation','mode',Object.entries(modes).filter(([k]) => k!=='both' && (booking.mode==='both' || booking.mode===k)))}
            {submit('Confirmer l’inscription')}
          </>)}
      </section>
    </div>}
  </>;
}
