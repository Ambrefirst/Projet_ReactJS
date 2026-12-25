import React, { useState } from 'react';
import { CourseArt } from './Artwork.jsx';
import { Icon } from './Icons.jsx';

export function ContentReview({data,action}) {
  const [selected,setSelected]=useState(() => (data.modules.find(m => m.status==='pending') || data.modules[0])?.id || ''),[tab,setTab]=useState('chapters'),[reason,setReason]=useState(''),[error,setError]=useState('');
  const module=data.modules.find(m => m.id===selected);
  const trainer=m => data.trainers.find(t => t.id===m.trainerId)?.name || 'Formateur';
  const status=m => m.status==='approved'?'Validé':m.status==='pending'?'En attente':'Refusé';
  const time=n => Math.floor(n/60)+' h '+String(n%60).padStart(2,'0');
  const total=c => c.items.reduce((n,i) => n+Number(i.minutes),0);
  async function review(approve) {
    if (!approve && !reason.trim()) {setError('Un motif de refus est obligatoire.');return;}
    if (await action('module-review',{id:module.id,approve,reason})) {setReason('');setError('');setSelected('');}
  }
  if (!module) return <section><div className="page-heading"><h1>Validation des contenus</h1><p>Consultez les modules et leurs demandes de validation.</p></div>
    <div className="review-list">{data.modules.map(m => <button className="review-list-item" key={m.id} onClick={() => {setSelected(m.id);setTab('chapters');}}>
      <CourseArt title={m.title} domain={m.domain} image={m.image}/><span><strong>Module : {m.title}</strong><small>Formateur : {trainer(m)}</small></span>
      <span className={'profile-status '+m.status}>{status(m)}</span><Icon name="arrow" size={17}/></button>)}</div>
  </section>;
  return <section className="review-detail">
    <button className="text-button" onClick={() => {setSelected('');setReason('');setError('');}}><Icon name="back" size={16}/> Retour aux contenus</button>
    <h1>Module : {module.title}</h1>
    <div className="review-summary"><CourseArt title={module.title} domain={module.domain} image={module.image}/>
      <div><strong>{module.title}</strong><p>Formateur : {trainer(module)}</p></div><span className={'profile-status '+module.status}>{status(module)}</span></div>
    <div className="tabs" role="tablist">{[['details','Détails'],['chapters','Chapitres ('+module.chapters.length+')'],['history','Historique']].map(([k,v]) =>
      <button role="tab" key={k} aria-selected={tab===k} onClick={() => setTab(k)}>{v}</button>)}</div>
    {tab==='chapters' && module.chapters.map((c,i) => <article className="review-chapter" key={i}>
      <div><strong>Chapitre {i+1} : {c.title}</strong><span>{time(total(c))}</span></div>
      {c.items.map((it,j) => <p key={j}><Icon name="check" size={17}/> {it.title}<small>{it.minutes} min</small></p>)}
    </article>)}
    {tab==='details' && <div className="panel"><h2>Informations du module</h2><p>{module.description || 'Description non renseignée.'}</p><p>{module.domain} · {module.specialty}</p></div>}
    {tab==='history' && <div className="panel"><h2>Historique des modifications</h2>
      {(module.history || []).map((h,i) => <p key={i}>{new Date(h.date).toLocaleString('fr-FR')} · {h.label} {h.reason}</p>)}
      {!module.history?.length && <p>Aucun historique disponible.</p>}</div>}
    {module.status==='pending' && <div className="review-actions">
      <label>Motif de refus (si nécessaire)<input value={reason} onChange={e => setReason(e.target.value)} placeholder="Expliquer le motif…"/></label>
      {error && <p className="alert error">{error}</p>}
      <div className="actions"><button className="danger-outline" onClick={() => review(false)}>Refuser</button><button onClick={() => review(true)}>Valider</button></div>
    </div>}
  </section>;
}
