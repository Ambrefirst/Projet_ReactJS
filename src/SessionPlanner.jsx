import React, { useState } from 'react';
import { Icon } from './Icons.jsx';
import { CourseArt } from './Artwork.jsx';
import { StatusBadge, sessionState } from './ProductViews.jsx';
import { SessionCalendar } from './SessionCalendar.jsx';

export function SessionPlanner({data,modules,action,onOpen,creating,onCreate,onCancel}) {
  const [moduleId,setModule]=useState(''),[day,setDay]=useState(''),[start,setStart]=useState(''),[end,setEnd]=useState('');
  const [mode,setMode]=useState('onsite'),[error,setError]=useState('');
  const selected=modules.find(m => m.id===moduleId);
  const minutes=start && end ? (Date.parse('2000-01-01T'+end)-Date.parse('2000-01-01T'+start))/60000 : 0;
  async function save(e) {
    e.preventDefault();
    const element=e.currentTarget;
    if (minutes<=0) {setError('L’heure de fin doit suivre l’heure de début.');return;}
    const b=Object.fromEntries(new FormData(e.currentTarget));
    const elements=(selected?.chapters || []).flatMap((c,i) => c.items.flatMap((_,j) => b['item-'+i+'-'+j]?[{chapter:i,item:j}]:[]));
    const ok=await action('session',{moduleId,start:day+'T'+start,minutes,price:b.price,capacity:b.capacity,mode,
      elements,chapters:[...new Set(elements.map(x => x.chapter))]});
    if (ok) {element.reset();setModule('');setDay('');setStart('');setEnd('');setMode('onsite');setError('');onCancel();}
  }
  const sessions=data.sessions.filter(s => modules.some(m => m.id===s.moduleId));
  if (!creating) return <div className="learner-course-page">
    <header className="learner-course-heading"><div><div className="section-kicker">ESPACE FORMATEUR</div><h1>Mes séances</h1>
      <p>Consultez votre calendrier et ouvrez le détail d’une séance.</p></div>
      <button onClick={onCreate}><Icon name="calendar" size={17}/> Planifier une séance</button></header>
    <SessionCalendar sessions={sessions} modules={modules} onOpen={onOpen}/>
    <section className="product-panel"><h2>Toutes mes séances</h2>
      {[...sessions].sort((a,b)=>Date.parse(b.start)-Date.parse(a.start)).map(s => <button className="product-list-link" key={s.id} onClick={() => onOpen(s.id)}>
        <span>{modules.find(m => m.id===s.moduleId)?.title}<small>{new Date(s.start).toLocaleString('fr-FR')}</small></span><StatusBadge state={sessionState(s)}/><Icon name="arrow" size={16}/></button>)}
      {!sessions.length && <p>Aucune séance planifiée.</p>}</section>
  </div>;
  return <>
    <button className="text-button" onClick={onCancel}><Icon name="back" size={16}/> Mes séances</button>
    <div className="page-heading"><div className="section-kicker">PLANIFICATION</div><h1>Planifier une séance</h1><p>Renseignez le module, les horaires et les conditions de participation.</p></div>
    <form className="planner-form" onSubmit={save}>
      {error && <p className="alert error">{error}</p>}
      <div className="planner-columns"><div>
      <label>Module concerné *<select required value={moduleId} onChange={e => setModule(e.target.value)}><option value="">Choisir un module validé</option>
        {modules.filter(m => m.status==='approved').map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
      <div className="planner-grid"><label>Date<input required type="date" value={day} onChange={e => setDay(e.target.value)}/></label>
        <label>Début<input required type="time" value={start} onChange={e => setStart(e.target.value)}/></label>
        <label>Fin<input required type="time" value={end} onChange={e => setEnd(e.target.value)}/></label></div>
      <p className="tag"><Icon name="clock" size={15}/> Durée · {minutes>0?minutes+' min':'à calculer'}</p>
      {selected && <fieldset><legend>Chapitres et éléments concernés</legend>{selected.chapters.map((c,i) => <div className="detail" key={i}>
        <strong>{c.title}</strong>{c.items.map((it,j) => <label className="check" key={j}><input type="checkbox" name={'item-'+i+'-'+j} defaultChecked/>{it.title} · {it.minutes} min</label>)}
      </div>)}</fieldset>}
      </div><div>
      <label>Tarif (DH) *<input name="price" type="number" min="0" required/></label>
      <fieldset><legend>Mode de formation</legend>{[['onsite','Présentiel'],['online','À distance'],['both','Les deux']].map(([key,label]) =>
        <label className="check" key={key}><input type="radio" checked={mode===key} onChange={() => setMode(key)}/>{label}</label>)}</fieldset>
      <label>Places disponibles *<input name="capacity" type="number" min="1" required/></label>
      <div className="planner-calendar"><h3>Choisir une date</h3><p>Les points indiquent vos séances déjà planifiées.</p>
        <SessionCalendar sessions={sessions} modules={modules} compact selectedDate={day} onDateSelect={setDay}/></div>
      </div></div>
      <div className="actions"><button type="button" className="secondary" onClick={onCancel}>Annuler</button>
        <button type="submit">Créer la séance</button></div>
    </form>
  </>;
}
