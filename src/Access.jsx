import React, { useState } from 'react';
import { HeroArt } from './Artwork.jsx';
import { Icon } from './Icons.jsx';

export function Access({data,action,onAccess,onBack,initialMode='access'}) {
  const [mode,setMode]=useState(initialMode), [role,setRole]=useState('learner'), [email,setEmail]=useState('');
  const [error,setError]=useState(''), [notice,setNotice]=useState('');
  const [name,setName]=useState(''), [phone,setPhone]=useState(''), [qualifications,setQualifications]=useState(''), [specialty,setSpecialty]=useState('');
  const specialties=data.domains.flatMap(d => d.children);
  async function submit(e) {
    e.preventDefault(); setError(''); setNotice('');
    const address=email.trim().toLowerCase();
    if (mode==='create') {
      const result=await action(role==='trainer'?'trainer':'learner-create',{name,phone,email:address,qualifications,specialty});
      if (!result) {setError('Création impossible. Vérifiez les informations saisies.');return;}
      if (role==='learner' && result.id) {onAccess({role,id:result.id,name:result.name,email:result.email});return;}
      setMode('access');setNotice(role==='trainer'?'Profil envoyé pour validation. Vous pouvez consulter son état.':'Profil créé. Saisissez votre e-mail pour accéder à votre espace.');return;
    }
    const person=role==='admin' ? address==='admin@forma.test' && {id:'admin-demo',name:'Administration',email:address} :
      (role==='trainer'?data.trainers:data.learners).find(p => p.email.toLowerCase()===address);
    if (!person) {setError('Aucun profil correspondant à cet e-mail et à cet espace.');return;}
    onAccess({role,id:person.id,name:person.name,email:person.email});
  }
  function changeMode(next) {setMode(next);setError('');setNotice('');if(next==='create' && role==='admin') setRole('learner');}
  return <div className="access-page">
    <section className="access-story">
      <button className="access-brand" onClick={onBack}><span className="logo-mark"><Icon name="graduation" size={26}/></span> FORMA</button>
      <div className="access-story-copy"><div className="hero-kicker"><Icon name="spark" size={15}/> CENTRE DE FORMATION</div>
        <h1>Bienvenue sur Forma.</h1>
        <p>Retrouvez vos programmes, vos séances et votre suivi dans un même espace.</p>
        <div className="access-benefits"><span><Icon name="book" size={17}/> Accès à vos formations</span>
          <span><Icon name="chart" size={17}/> Suivi de vos progrès</span><span><Icon name="check" size={17}/> Évaluations et résultats</span></div>
      </div>
      <HeroArt/>
    </section>
    <section className="access-content">
      <button className="text-button" onClick={onBack}><Icon name="back" size={17}/> Retour au catalogue</button>
      <div className="access-form-wrap">
        <div className="access-tabs" role="tablist">
          <button role="tab" aria-selected={mode==='access'} onClick={() => changeMode('access')}>Connexion</button>
          <button role="tab" aria-selected={mode==='create'} onClick={() => changeMode('create')}>Inscription</button>
        </div>
        <div className="section-kicker">ESPACE PERSONNEL</div>
        <h1>{mode==='access'?'Accéder à mon espace':'Créer mon profil'}</h1>
        <p>{mode==='access'?'Choisissez votre espace et saisissez votre e-mail.':'Renseignez vos coordonnées pour créer un profil.'}</p>
        <div className="access-roles" aria-label="Type d’espace">
          {[['learner','Apprenant','graduation'],['trainer','Formateur','book'],...(mode==='access'?[['admin','Administrateur','check']]:[])].map(([key,label,icon]) =>
            <button type="button" key={key} className={role===key?'chosen':''} onClick={() => {setRole(key);setError('');}}><Icon name={icon} size={18}/>{label}</button>)}
        </div>
        <form className="access-form" onSubmit={submit}>
          {error && <p className="alert error">{error}</p>}{notice && <p className="alert">{notice}</p>}
          {mode==='create' && <label>Nom complet<input required value={name} onChange={e => setName(e.target.value)} autoComplete="name"/></label>}
          <label>Adresse e-mail<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email"/></label>
          {mode==='create' && <>
            <label>Téléphone<input required type="tel" value={phone} onChange={e => setPhone(e.target.value)}/></label>
            {role==='trainer' && <><label>Qualifications et expérience<input required value={qualifications} onChange={e => setQualifications(e.target.value)}/></label>
              <label>Spécialité<select required value={specialty} onChange={e => setSpecialty(e.target.value)}><option value="">Choisir</option>{specialties.map(s => <option key={s}>{s}</option>)}</select></label></>}
          </>}
          <button type="submit">{mode==='access'?'Accéder à mon espace':'Créer mon profil'} <Icon name="arrow" size={17}/></button>
        </form>
        <p className="access-toggle">{mode==='access'?'Nouveau sur Forma ?':'Déjà un profil ?'} <button className="text-link" onClick={() => changeMode(mode==='access'?'create':'access')}>{mode==='access'?'Créer un profil':'Accéder à mon espace'}</button></p>
        <p className="access-note">Mode de démonstration local · accès par e-mail sans authentification.</p>
        <details className="demo-hint"><summary>Informations pour la démonstration</summary>
          <p>Cet accès local sélectionne un profil par e-mail. Il ne constitue pas une authentification.</p>
          <p>Apprenant · lina@example.test<br/>Formateur · ahmed@example.test<br/>Administrateur · admin@forma.test</p>
        </details>
      </div>
    </section>
  </div>;
}
