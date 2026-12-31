import React, { useState } from 'react';
import { Avatar } from './Artwork.jsx';
import { ImageField } from './ImageField.jsx';
import { Icon } from './Icons.jsx';
import { StatusBadge } from './ProductViews.jsx';

export function ProfileWorkspace({person,kind,domains=[],action}) {
  const initial=() => ({name:person.name || '',phone:person.phone || '',qualifications:person.qualifications || '',
    specialty:person.specialty || '',photo:person.photo || ''});
  const [values,setValues]=useState(initial),[tab,setTab]=useState('details'),[busy,setBusy]=useState(false);
  const trainer=kind==='trainer';
  const tabs=[['details','Informations personnelles'],...(trainer?[['expertise','Expertise'],['photo','Photo de profil']]:[]),['account','Compte']];
  const change=(key,value) => setValues(old => ({...old,[key]:value}));
  const domain=domains.find(d => d.children.includes(values.specialty));
  const dirty=JSON.stringify(values)!==JSON.stringify(initial());
  async function save(e) {
    e.preventDefault();setBusy(true);
    try {await action('profile-update',{kind,id:person.id,...values});} finally {setBusy(false);}
  }
  return <section className="profile-workspace">
    <div className="profile-cover" aria-hidden="true"><span/><span/></div>
    <header className="profile-identity"><div className="profile-avatar"><Avatar person={{...person,photo:values.photo}} size={90}/></div>
      <div><div className="section-kicker">PROFIL {trainer?'FORMATEUR':'APPRENANT'}</div><h1>{values.name || person.name}</h1><p>{person.email}</p></div>
      {trainer && <StatusBadge state={person.status}/>}
    </header>
    <nav className="profile-tabs" aria-label="Rubriques du profil">
      {tabs.map(([id,label]) => <button key={id} aria-current={tab===id?'page':undefined} onClick={() => setTab(id)}>{label}</button>)}
    </nav>
    {tab==='account' ? <section className="profile-content"><h2>Informations du compte</h2><p>Informations associées à votre espace.</p>
      <div className="profile-form-row"><span>Adresse e-mail</span><strong>{person.email}</strong></div>
      <div className="profile-form-row"><span>Rôle</span><strong>{trainer?'Formateur':'Apprenant'}</strong></div>
    </section> : <form className="profile-content" onSubmit={save}>
      {tab==='details' && <><h2>Informations personnelles</h2><p>Modifiez les coordonnées affichées sur votre profil.</p>
        <div className="profile-form-row"><label htmlFor="profile-name">Nom complet</label><input id="profile-name" required value={values.name} onChange={e => change('name',e.target.value)}/></div>
        <div className="profile-form-row"><label htmlFor="profile-email">Adresse e-mail</label><input id="profile-email" type="email" readOnly value={person.email}/></div>
        <div className="profile-form-row"><label htmlFor="profile-phone">Téléphone</label><input id="profile-phone" type="tel" required value={values.phone} onChange={e => change('phone',e.target.value)}/></div>
      </>}
      {tab==='expertise' && <><h2>Expertise professionnelle</h2><p>Présentez vos qualifications et votre spécialité.</p>
        <div className="profile-form-row"><label htmlFor="profile-qualifications">Qualifications et expériences</label><textarea id="profile-qualifications" rows="4" value={values.qualifications} onChange={e => change('qualifications',e.target.value)}/></div>
        <div className="profile-form-row"><label htmlFor="profile-specialty">Spécialité</label><select id="profile-specialty" value={values.specialty} onChange={e => change('specialty',e.target.value)}>
          <option value="">Choisir une spécialité</option>{domains.map(d => <optgroup key={d.id} label={d.name}>{d.children.map(s => <option key={s}>{s}</option>)}</optgroup>)}</select></div>
        {domain && <div className="profile-form-row"><span>Domaine</span><strong>{domain.name}</strong></div>}
      </>}
      {tab==='photo' && <><h2>Photo de profil</h2><p>Choisissez une image pour personnaliser votre profil.</p>
        <div className="profile-form-row"><Avatar person={{...person,photo:values.photo}} size={70}/><ImageField label="Choisir une image" value="" onChange={v => change('photo',v)}/></div></>}
      <footer className="profile-actions"><button type="button" className="secondary" disabled={!dirty} onClick={() => setValues(initial())}>Annuler</button>
        <button type="submit" disabled={!dirty || busy}><Icon name="check" size={16}/> Enregistrer</button></footer>
    </form>}
  </section>;
}

export function TrainerProfile({trainer,domains,action}) {
  return <ProfileWorkspace person={trainer} kind="trainer" domains={domains} action={action}/>;
}
