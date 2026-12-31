import React from 'react';
import { CourseArt } from './Artwork.jsx';
import { ImageField } from './ImageField.jsx';
import { Icon } from './Icons.jsx';

const minutes=c => c.items.reduce((n,it) => n+Number(it.minutes),0);
const duration=n => Math.floor(n/60)+' h '+String(n%60).padStart(2,'0');
export function ModuleEditor({draft,domains,change,save,close,error}) {
  return <section className="module-editor">
    <div className="editor-toolbar"><button className="text-button" onClick={close}><Icon name="back" size={16}/> Retour</button>
      <button onClick={save}><Icon name="check" size={16}/> Enregistrer</button></div>
    <div className="page-heading"><div className="section-kicker">ÉDITEUR DE FORMATION</div>
      <h1>{draft.id?'Modifier le module':'Créer un module'}</h1><p>Présentez votre formation, puis structurez ses chapitres.</p></div>
    {error && <p className="alert error">{error}</p>}
    <div className="editor-intro">
      <div className="editor-image"><CourseArt title={draft.title} domain={draft.domain} image={draft.image}/>
        <ImageField label="Changer l’image" value="" onChange={image => change(d => d.image=image)}/></div>
      <div><label>Titre du module *<input value={draft.title} onChange={e => change(d => d.title=e.target.value)}/></label>
        <label>Domaine<select value={draft.domain} onChange={e => change(d => {d.domain=e.target.value;d.specialty='';})}>
          <option value="">Choisir un domaine</option>{domains.map(d => <option key={d.id}>{d.name}</option>)}</select></label>
        <label>Sous-domaine<select value={draft.specialty} onChange={e => change(d => d.specialty=e.target.value)}>
          <option value="">Choisir un sous-domaine</option>{(domains.find(d => d.name===draft.domain)?.children || []).map(s => <option key={s}>{s}</option>)}</select></label></div>
    </div>
    <label>Description du module<textarea rows="3" value={draft.description || ''} onChange={e => change(d => d.description=e.target.value)} placeholder="Décrivez les compétences abordées…"/></label>
    <div className="section-heading"><h2>Chapitres</h2><button className="secondary" onClick={() => change(d => d.chapters.push({title:'',items:[{title:'',minutes:30}]}))}>+ Ajouter un chapitre</button></div>
    {draft.chapters.map((c,i) => <details className="editor-chapter" key={i} open={i===0}>
      <summary><strong>Chapitre {i+1} : {c.title || 'Sans titre'}</strong><span>{duration(minutes(c))}</span></summary>
      <div className="chapter-fields"><label>Titre du chapitre<input value={c.title} onChange={e => change(d => d.chapters[i].title=e.target.value)}/></label>
        {c.items.map((it,j) => <div className="chapter-item" key={j}>
          <label>Élément<input value={it.title} onChange={e => change(d => d.chapters[i].items[j].title=e.target.value)}/></label>
          <label>Minutes<input type="number" min="1" value={it.minutes} onChange={e => change(d => d.chapters[i].items[j].minutes=Number(e.target.value))}/></label>
          <button className="danger-outline" onClick={() => change(d => d.chapters[i].items.splice(j,1))}>Retirer</button></div>)}
        <div className="actions"><button className="secondary" onClick={() => change(d => d.chapters[i].items.push({title:'',minutes:30}))}>Ajouter un élément</button>
          <button className="danger-outline" onClick={() => change(d => d.chapters.splice(i,1))}>Retirer le chapitre</button></div>
      </div>
    </details>)}
    <div className="editor-total">Durée totale du module · {duration(draft.chapters.reduce((n,c) => n+minutes(c),0))}</div>
    <div className="actions"><button onClick={save}>Soumettre à validation</button><button className="secondary" onClick={close}>Annuler</button></div>
  </section>;
}
