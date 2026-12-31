import React, { useEffect, useState } from 'react';
import { Icon } from './Icons.jsx';
import { formatDate, sessionState, StatusBadge } from './ProductViews.jsx';

const dayKey=d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const shift=(d,n) => new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const monthStart=d => new Date(d.getFullYear(),d.getMonth(),1);
const weekdays=['Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.','Dim.'];
export function SessionCalendar({sessions,modules,onOpen,compact=false,selectedDate,onDateSelect}) {
  const [month,setMonth]=useState(()=>monthStart(selectedDate?new Date(selectedDate+'T12:00:00'):new Date())),
    [selected,setSelected]=useState(()=>selectedDate || dayKey(new Date()));
  useEffect(() => {
    if (selectedDate) {const d=new Date(selectedDate+'T12:00:00');setSelected(selectedDate);setMonth(monthStart(d));}
  },[selectedDate]);
  const first=monthStart(month), offset=(first.getDay()+6)%7;
  const cells=Array.from({length:42},(_,i)=>shift(first,i-offset));
  const byDay=new Map();
  sessions.forEach(s => {const key=dayKey(new Date(s.start));byDay.set(key,[...(byDay.get(key) || []),s]);});
  const title=s => modules.find(m => m.id===s.moduleId)?.title || 'Formation';
  const daySessions=(byDay.get(selected) || []).slice().sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  function move(n) {
    const next=new Date(month.getFullYear(),month.getMonth()+n,1);
    setMonth(next);setSelected(dayKey(next));
  }
  function choose(d) {setSelected(dayKey(d));if(d.getMonth()!==month.getMonth())setMonth(monthStart(d));onDateSelect?.(dayKey(d));}
  return <section className={'session-calendar'+(compact?' calendar-compact':'')}>
    <header className="calendar-toolbar"><div><div className="section-kicker">CALENDRIER</div>
      <h2>{month.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</h2></div>
      <div className="calendar-controls"><button className="secondary" onClick={() => {const today=new Date();setMonth(monthStart(today));choose(today);}}>Aujourd’hui</button>
        <button className="secondary" aria-label="Mois précédent" onClick={() => move(-1)}>‹</button>
        <button className="secondary" aria-label="Mois suivant" onClick={() => move(1)}>›</button></div></header>
    <div className="calendar-scroll"><div className="calendar-grid">
      {weekdays.map(d => <div className="calendar-weekday" key={d}>{d}</div>)}
      {cells.map(d => {const key=dayKey(d), events=(byDay.get(key) || []).slice().sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
        return <div key={key} className={'calendar-cell '+(d.getMonth()!==month.getMonth()?'outside ':'')+(selected===key?'selected':'')}>
          <button className={'calendar-day '+(key===dayKey(new Date())?'today':'')} aria-label={d.toLocaleDateString('fr-FR',{dateStyle:'full'})+' · '+events.length+' séance(s)'} aria-pressed={selected===key} onClick={() => choose(d)}>{d.getDate()}</button>
          {compact && events.length>0 && <span className="calendar-dot" title={events.length+' séance(s)'}/>}
          {!compact && events.slice(0,3).map(s => <button key={s.id} className={'calendar-event event-'+sessionState(s)} onClick={() => {choose(d);onOpen?.(s.id);}}>
            <small>{new Date(s.start).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</small><span>{title(s)}</span></button>)}
          {!compact && events.length>3 && <button className="calendar-more" onClick={() => choose(d)}>+ {events.length-3} autre(s)</button>}
        </div>;})}
    </div></div>
    <div className="calendar-day-list"><h3>{selected?new Date(selected+'T12:00:00').toLocaleDateString('fr-FR',{dateStyle:'full'}):'Séances du jour'}</h3>
      {daySessions.map(s => onOpen ? <button className="home-calendar-item" key={s.id} onClick={() => onOpen(s.id)}><i/><span><strong>{title(s)}</strong><small>{formatDate(s.start)}</small></span><StatusBadge state={sessionState(s)}/><Icon name="arrow" size={16}/></button> :
        <div className="home-calendar-item" key={s.id}><i/><span><strong>{title(s)}</strong><small>{formatDate(s.start)}</small></span></div>)}
      {!daySessions.length && <p className="home-empty">Aucune séance à cette date.</p>}</div>
  </section>;
}
