import React, { useState } from 'react';
import { Icon } from './Icons.jsx';
import { CourseArt } from './Artwork.jsx';
import { StatusBadge, sessionState } from './ProductViews.jsx';

export function SessionPlanner({data,modules,action,onOpen}) {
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
    if (ok) {element.reset();setModule('');setDay('');setStart('');setEnd('');setMode('onsite');setError('');}
  }
  return <>
    <div className="page-heading"><h1>Planifier une séance</h1></div>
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
      </div></div>
      <div className="actions"><button type="button" className="secondary" onClick={e => {e.currentTarget.form.reset();setModule('');setDay('');setStart('');setEnd('');setMode('onsite');setError('');}}>Annuler</button>
        <button type="submit">Créer la séance</button></div>
    </form>
    <h2>Séances du formateur</h2><div className="course-grid">{data.sessions.filter(s => modules.some(m => m.id===s.moduleId)).map((s,i) => {
      const m=modules.find(m => m.id===s.moduleId);
      return <article className="course-card" key={s.id}><CourseArt title={m.title} domain={m.domain} image={m.image} index={i}/>
        <div className="course-body"><h3>{m.title}</h3><p>{new Date(s.start).toLocaleString('fr-FR')} · {s.minutes} min</p>
          <StatusBadge state={sessionState(s)}/> <button className="secondary" onClick={() => onOpen(s.id)}>Voir le détail</button></div></article>;
    })}</div>
  </>;
}
