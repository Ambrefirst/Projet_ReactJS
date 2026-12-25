import React, { useState } from 'react';
import { Avatar } from './Artwork.jsx';
import { ImageField } from './ImageField.jsx';
import { Icon } from './Icons.jsx';

export function TrainerProfile({trainer,domains,action}) {
  const [name,setName]=useState(trainer.name),[phone,setPhone]=useState(trainer.phone || '');
  const [qualifications,setQualifications]=useState(trainer.qualifications || '');
  const [specialty,setSpecialty]=useState(trainer.specialty || ''),[photo,setPhoto]=useState(trainer.photo || '');
  const domain=domains.find(d => d.children.includes(specialty));
  async function save(e) {
    e.preventDefault();
    await action('profile-update',{kind:'trainer',id:trainer.id,name,phone,qualifications,specialty,photo});
  }
  return <section className="trainer-profile">
    <div className="trainer-profile-heading"><h1>Mon profil</h1>
      <span className={'profile-status '+trainer.status}>{trainer.status==='approved'?'Validé':trainer.status==='pending'?'En attente de validation':'Refusé'}</span></div>
    <form className="trainer-profile-form" onSubmit={save}>
      <div className="profile-details">
        <div className="profile-photo">
          <Avatar person={{...trainer,photo}} size={124}/>
          <ImageField label="Changer la photo" value="" onChange={setPhoto}/>
        </div>
        <div className="profile-fields">
          <label>Nom & prénom<input required value={name} onChange={e => setName(e.target.value)}/></label>
          <label>E-mail<input type="email" value={trainer.email} readOnly/></label>
          <label>Téléphone<input required type="tel" value={phone} onChange={e => setPhone(e.target.value)}/></label>
        </div>
      </div>
      <label>Qualifications & expériences<textarea required rows="3" value={qualifications} onChange={e => setQualifications(e.target.value)}/></label>
      <div className="profile-specialties"><strong>Domaines & spécialités</strong>
        <div>{domain && <span>{domain.name}</span>}{specialty && <span>{specialty}</span>}</div>
        <details><summary>Modifier la spécialité</summary><label>Spécialité<select value={specialty} onChange={e => setSpecialty(e.target.value)} required>
          <option value="">Choisir</option>{domains.map(d => <optgroup key={d.id} label={d.name}>{d.children.map(s => <option key={s}>{s}</option>)}</optgroup>)}
        </select></label></details>
      </div>
      <div className="profile-save"><button type="submit"><Icon name="check" size={17}/> Enregistrer les modifications</button></div>
    </form>
  </section>;
}
