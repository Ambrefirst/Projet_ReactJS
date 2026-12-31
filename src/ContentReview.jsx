import React, { useState } from 'react';
import { CourseArt } from './Artwork.jsx';
import { Icon } from './Icons.jsx';
import { StatusBadge } from './ProductViews.jsx';

export function ContentReview({data,action,moduleId,statusFilter,navigate}) {
  const [query,setQuery]=useState(''),[reason,setReason]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('');
  const [filter,setFilter]=useState(statusFilter || 'pending'),[tab,setTab]=useState('chapters');
  const module=data.modules.find(m => m.id===moduleId);
  const trainer=m => data.trainers.find(t => t.id===m.trainerId)?.name || 'Formateur';
  const time=n => Math.floor(n/60)+' h '+String(n%60).padStart(2,'0');
  const total=c => c.items.reduce((n,i) => n+Number(i.minutes),0);
  const counts=Object.fromEntries(['pending','approved','rejected'].map(s => [s,data.modules.filter(m => m.status===s).length]));
  const filtered=[...data.modules].sort((a,b) => Number(b.status==='pending')-Number(a.status==='pending'))
    .filter(m => (filter==='all' || m.status===filter) && (m.title+' '+trainer(m)+' '+m.domain).toLowerCase().includes(query.toLowerCase().trim()));
  const open=id => {setReason('');setError('');setTab('chapters');navigate('admin','reviews'+(id?'?module='+encodeURIComponent(id):''));};
  async function review(approve) {
    if (!approve && !reason.trim()) {setError('Un motif de refus est obligatoire.');return;}
    if (await action('module-review',{id:module.id,approve,reason})) {open('');setNotice(approve?'Module validé.':'Module refusé.');}
  }
  if (module) return <section className="review-detail">
    <button className="text-button" onClick={() => open('')}><Icon name="back" size={16}/> Retour aux validations</button>
    <h1>Module : {module.title}</h1>
    <div className="review-summary"><CourseArt title={module.title} domain={module.domain} image={module.image}/>
      <div><strong>{module.title}</strong><p>Formateur : {trainer(module)}</p></div><StatusBadge state={module.status}/></div>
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
  return <section className="product-page">
    <div className="product-heading"><div><div className="section-kicker">ADMINISTRATION</div><h1>Validation des contenus</h1><p>Examinez les programmes et traitez les demandes en attente.</p></div></div>
    {notice && <p className="alert" role="status">{notice}</p>}
    <div className="product-filter-tabs">{[['pending','En attente'],['approved','Validés'],['rejected','Refusés'],['all','Tous']].map(([key,label]) =>
      <button key={key} className={filter===key?'selected':''} onClick={() => setFilter(key)}>{label} <span>{key==='all'?data.modules.length:counts[key]}</span></button>)}</div>
    <label className="product-search"><Icon name="search" size={18}/><input aria-label="Rechercher un contenu" placeholder="Module, formateur ou domaine…" value={query} onChange={e => setQuery(e.target.value)}/></label>
    <div className="review-list">{filtered.map(m => <button className="review-list-item" key={m.id} onClick={() => open(m.id)}>
      <CourseArt title={m.title} domain={m.domain} image={m.image}/><span><strong>Module : {m.title}</strong><small>Formateur : {trainer(m)} · {m.chapters.length} chapitre(s)</small></span>
      <StatusBadge state={m.status}/><Icon name="arrow" size={17}/></button>)}</div>
    {!filtered.length && <div className="product-empty">Aucun contenu dans cette sélection. <button className="text-link" onClick={() => {setFilter('all');setQuery('');}}>Voir tous les contenus</button></div>}
  </section>;
}
