import React, { useEffect, useState } from 'react';
import { Icon } from './Icons.jsx';
import { CourseArt, HeroArt } from './Artwork.jsx';
import { form, field, select, submit } from './ui.jsx';
import { CourseCard, courseFacts, durationLabel } from './Home.jsx';
import { Avatar } from './Artwork.jsx';
import { StatusBadge, sessionState } from './ProductViews.jsx';
import { CatalogAgenda } from './CatalogAgenda.jsx';

const total=m => m.chapters.reduce((n,c) => n+c.items.reduce((s,i) => s+Number(i.minutes),0),0);
const duration=n => `${Math.floor(n/60)} h ${String(n%60).padStart(2,'0')}`;
const date=d => new Date(d).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'});
const modes={both:'Hybride',onsite:'Présentiel',online:'À distance'};

export function Catalog({data,personal=false,learner,moduleId,initialQuery='',initialDomain='',initialTab='programme',view='catalogue',sessionId,period,
  changeView,changeDomain,changeSession,changePeriod,open,openTrainer,back,backLabel,enroll,error,message,goLearner}) {
  const [query,setQuery]=useState(initialQuery), [domain,setDomain]=useState(initialDomain), [specialty,setSpecialty]=useState('');
  const [mode,setMode]=useState(''), [price,setPrice]=useState(''), [day,setDay]=useState(''), [trainer,setTrainer]=useState('');
  const [filters,setFilters]=useState(false), [tab,setTab]=useState('programme'), [booking,setBooking]=useState(null), [booked,setBooked]=useState(false);
  const [sort,setSort]=useState('recent');
  useEffect(() => setQuery(initialQuery),[initialQuery]);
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
    && (m.title+' '+m.domain+' '+m.specialty+' '+(m.description || '')).toLowerCase().includes(query.toLowerCase())
    && (!(mode || price || day || trainer) || sessionsFor(m.id).some(matches)))
    .sort((a,b) => sort==='name'?a.title.localeCompare(b.title,'fr'):sort==='price'?(courseFacts(data,a).price ?? Infinity)-(courseFacts(data,b).price ?? Infinity):0);
  const selected=data.modules.find(m => m.id===moduleId && m.status==='approved');
  function reset() {setQuery('');setDomain('');setSpecialty('');setMode('');setPrice('');setDay('');setTrainer('');changeDomain('');}
  const rating=id => {
    const ratings=data.ratings.filter(r => r.sessionId===id);
    return ratings.length ? (ratings.reduce((n,r) => n+r.stars,0)/ratings.length).toFixed(1)+'/5' : null;
  };
  if (moduleId && !selected) return <section className="empty"><Icon name="book" size={28}/><h1>Formation indisponible</h1><button onClick={back}>Retour au catalogue</button></section>;
  return <>
    {moduleId ? <>
      <button className="text-button" onClick={back}><Icon name="back" size={17}/> Retour {{accueil:'à l’accueil','mon espace':'à mon espace',agenda:'à l’agenda',séance:'à la séance',formateurs:'aux formateurs'}[backLabel] || 'au catalogue'}</button>
      <section className="detail-hero"><CourseArt title={selected.title} domain={selected.domain} image={selected.image}/></section>
      <section className="course-heading detail-heading">
        <div><span className="tag">{selected.domain} · {selected.specialty}</span><h1>{selected.title}</h1>
          {selected.description && <p>{selected.description}</p>}
          <div className="course-meta">{openTrainer ? <button className="trainer-inline-link" onClick={() => openTrainer(selected.trainerId)}><Avatar person={data.trainers.find(t => t.id===selected.trainerId)} size={32}/> {trainerName(selected.trainerId)}</button> :
            <span><Avatar person={data.trainers.find(t => t.id===selected.trainerId)} size={32}/> {trainerName(selected.trainerId)}</span>}<span><Icon name="clock" size={16}/> {duration(total(selected))}</span></div>
        </div><div className="detail-price"><strong>{courseFacts(data,selected).price===null?'Tarif à venir':courseFacts(data,selected).price+' DH'}</strong>
          <span>★ {courseFacts(data,selected).rating || 'Nouveau'} · {courseFacts(data,selected).count} avis</span>
          <button onClick={() => setTab('sessions')}>Voir les séances</button></div>
      </section>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab==='programme'} onClick={() => setTab('programme')}>Programme</button>
        <button role="tab" aria-selected={tab==='sessions'} onClick={() => setTab('sessions')}>Informations pratiques</button>
        <button role="tab" aria-selected={tab==='reviews'} onClick={() => setTab('reviews')}>Avis</button>
      </div>
      {tab==='reviews' && <section className="panel"><h2>Avis des apprenants</h2>
        {data.ratings.filter(r => sessionsFor(selected.id).some(s => s.id===r.sessionId)).map(r => <div className="detail" key={r.id}><strong>★ {r.stars}/5</strong><p>{r.comment || 'Sans commentaire'}</p></div>)}
        {!courseFacts(data,selected).count && <p>Aucun avis pour le moment.</p>}</section>}
      {tab==='programme' && <section className="chapter-list">
        {selected.chapters.map((c,i) => <article className="chapter" key={i}>
          <span className="chapter-number">{String(i+1).padStart(2,'0')}</span><div><div className="chapter-heading"><h3>{c.title}</h3><small><Icon name="clock" size={14}/> {duration(c.items.reduce((n,it) => n+Number(it.minutes),0))}</small></div>
            <ul>{c.items.map((it,j) => <li key={j}><span>{it.title}</span><small>{it.minutes} min</small></li>)}</ul></div>
        </article>)}
      </section>}
      {tab==='sessions' && <section className="session-list">
        {sessionsFor(selected.id).map(s => <article className="session-row" key={s.id}>
          <span className="session-icon"><Icon name="calendar"/></span>
          <div><h3>{date(s.start)} <StatusBadge state={sessionState(s)}/></h3><p>{new Date(s.end).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})} · {modes[s.mode]} · {s.minutes} min · {s.price} DH</p>
            <small>{s.capacity-data.registrations.filter(r => r.sessionId===s.id).length} places disponibles {rating(s.id) && '· '+rating(s.id)}</small></div>
          {Date.parse(s.end)<=Date.now() ? <span className="tag">Terminée</span> :
            <button disabled={data.registrations.filter(r => r.sessionId===s.id).length>=s.capacity} onClick={() => {setBooking(s);setBooked(false);}}>{data.registrations.filter(r => r.sessionId===s.id).length>=s.capacity?'Complet':'S’inscrire à cette séance'}</button>}
        </article>)}
        {!sessionsFor(selected.id).length && <p className="empty">Aucune séance planifiée.</p>}
      </section>}
    </> : <>
      <div className="page-heading"><div className="section-kicker">CATALOGUE</div><h1>{personal?'Formations proposées':'Nos formations'}</h1><p>Comparez les programmes et trouvez votre prochaine séance.</p></div>
      <div className="learner-tabs catalog-view-tabs" role="tablist" aria-label="Explorer les formations">
        <button role="tab" aria-selected={view!=='agenda'} onClick={() => changeView('catalogue')}><Icon name="layers" size={16}/> Domaines et formations</button>
        <button role="tab" aria-selected={view==='agenda'} onClick={() => changeView('agenda')}><Icon name="calendar" size={16}/> Agenda des séances</button>
      </div>
      {view==='agenda' ? <CatalogAgenda data={data} sessionId={sessionId} period={period} onSession={changeSession}
        onAgenda={() => changeSession('')} onPeriod={changePeriod} openCourse={open}/> : <>
      <section className="catalog-domains"><div className="section-heading"><div><div className="section-kicker">DISCIPLINES</div><h2>Explorer par domaine</h2></div></div>
        <div className="domain-pills"><button aria-pressed={!domain} onClick={() => changeDomain('')}>Tous les domaines</button>
          {data.domains.map(d => <button key={d.id} aria-pressed={domain===d.name} onClick={() => changeDomain(d.name)}>
            <Icon name="layers" size={16}/> {d.name}<small>{data.modules.filter(m => m.status==='approved' && m.domain===d.name).length}</small></button>)}</div>
      </section>
      <section id="formations" className="catalog-section">
        <div className="catalog-layout">
        <aside className="catalog-filters"><h2>Filtres</h2>
          {domain && <p className="catalog-selected-domain">Domaine · {domain}</p>}
          <label>Sous-domaine<select value={specialty} onChange={e => setSpecialty(e.target.value)}><option value="">Tous</option>{data.domains.filter(d => !domain || d.name===domain).flatMap(d => d.children).map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Tarif maximum (DH)<input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)}/></label>
          <label>Date<input type="date" value={day} onChange={e => setDay(e.target.value)}/></label>
          <label>Formateur<select value={trainer} onChange={e => setTrainer(e.target.value)}><option value="">Tous</option>{data.trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
          <label>Mode de formation<select value={mode} onChange={e => setMode(e.target.value)}><option value="">Tous</option>{Object.entries(modes).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <button className="secondary" onClick={reset}>Réinitialiser</button>
        </aside><div className="catalog-results">
        <div className="section-heading"><h2>{modules.length} formation{modules.length!==1?'s':''}</h2>
          <select className="sort-select" aria-label="Trier les résultats" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="recent">Ordre de publication</option><option value="name">Nom A–Z</option><option value="price">Tarif croissant</option>
          </select></div>
        <div className="catalog-toolbar">
          <label className="search-box"><Icon name="search" size={19}/><input aria-label="Rechercher une formation" placeholder="Rechercher une formation…" value={query} onChange={e => setQuery(e.target.value)}/></label>
        </div>
        <div className="course-grid">{modules.map((m,i) => <CourseCard key={m.id} data={data} module={m} index={i} open={open}/>)}</div>
        {!modules.length && <div className="empty"><Icon name="search" size={26}/><h3>Aucune formation trouvée</h3><p>Modifiez vos filtres pour élargir la recherche.</p><button className="secondary" onClick={reset}>Réinitialiser</button></div>}
        </div></div>
      </section></>}
    </>}
    {booking && <div className="modal-backdrop" onMouseDown={e => {if(e.target===e.currentTarget) setBooking(null);}}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <div className="modal-heading"><div><div className="section-kicker">INSCRIPTION</div><h2 id="booking-title">Réserver une place</h2></div><button className="secondary" onClick={() => setBooking(null)} aria-label="Fermer">Fermer</button></div>
        <p>{date(booking.start)} · {booking.price} DH</p>
        {error && <p className="alert error">{error}</p>}
        {booked ? <><p className="alert">Inscription enregistrée.</p><button onClick={goLearner}>Voir mon espace</button></> :
          form(async b => {if(await enroll({...b,sessionId:booking.id})) setBooked(true);},<>
            {field('Nom complet','name','text',learner?.name || '')}{field('E-mail','email','email',learner?.email || '')}{field('Téléphone','phone','tel',learner?.phone || '')}
            {select('Participation','mode',Object.entries(modes).filter(([k]) => k!=='both' && (booking.mode==='both' || booking.mode===k)))}
            {submit('Confirmer l’inscription')}
          </>)}
      </section>
    </div>}
  </>;
}
