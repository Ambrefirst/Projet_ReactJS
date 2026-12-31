import React from 'react';
import { Icon } from './Icons.jsx';
import { CourseArt, Avatar } from './Artwork.jsx';

export const courseMinutes=m => m.chapters.reduce((n,c) => n+c.items.reduce((a,i) => a+Number(i.minutes),0),0);
export const durationLabel=n => Math.floor(n/60)+' h '+String(n%60).padStart(2,'0');
export function courseFacts(data,m) {
  const sessions=data.sessions.filter(s => s.moduleId===m.id);
  const ids=sessions.map(s => s.id);
  const ratings=data.ratings.filter(r => ids.includes(r.sessionId));
  return {price:sessions.length?Math.min(...sessions.map(s => s.price)):null,
    rating:ratings.length?(ratings.reduce((n,r) => n+r.stars,0)/ratings.length).toFixed(1):null, count:ratings.length};
}
export function CourseCard({data,module:m,index=0,open}) {
  const f=courseFacts(data,m);
  return <article className="course-card modern-course">
    <button className="course-image-button" onClick={() => open(m.id)} aria-label={'Voir '+m.title}><CourseArt title={m.title} domain={m.domain} index={index} image={m.image}/></button>
    <div className="course-body"><span className="course-category">{m.specialty}</span>
      <button className="course-title" onClick={() => open(m.id)}>{m.title}</button>
      <div className="course-rating"><span>★</span> {f.rating || 'Nouveau'} {f.count>0 && <small>({f.count} avis)</small>}</div>
      <div className="course-card-footer"><span><Icon name="clock" size={15}/> {durationLabel(courseMinutes(m))}</span><strong>{f.price===null?'Tarif à venir':f.price+' DH'}</strong></div>
    </div>
  </article>;
}
export function Home({data,open,search,catalog,explore,openSession,openTrainer}) {
  const [query,setQuery]=React.useState('');
  const popular=data.modules.filter(m => m.status==='approved').slice(0,4);
  const upcoming=data.sessions.filter(s => Date.parse(s.end)>Date.now() && data.modules.some(m => m.id===s.moduleId && m.status==='approved')).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  return <>
    <section className="home-hero">
      <div className="home-photo" aria-hidden="true"/>
      <div className="home-copy"><div className="home-eyebrow">CENTRE DE FORMATION DIGITAL</div>
        <h1>Apprenez.<br/>Progressez.<br/><em>Réussissez.</em></h1>
        <p>Découvrez nos formations en présentiel et à distance, et développez vos compétences avec nos formateurs.</p>
        <form className="home-search" onSubmit={e => {e.preventDefault();search(query);}}>
          <input aria-label="Rechercher une formation" placeholder="Rechercher une formation…" value={query} onChange={e => setQuery(e.target.value)}/>
          <button aria-label="Rechercher"><Icon name="search" size={19}/></button>
        </form>
      </div>
    </section>
    <section className="public-benefits" aria-label="Les espaces Forma">
      {[['book','Formations','Parcourez les programmes par domaine.'],['users','Formateurs','Découvrez les parcours de l’équipe.'],
        ['calendar','Agenda','Consultez les dates des séances.'],['check','Suivi','Retrouvez vos activités dans votre espace.']].map(([icon,title,description]) =>
        <div key={title}><span className="home-shortcut-icon"><Icon name={icon}/></span><strong>{title}</strong><p>{description}</p></div>)}
    </section>
    <section className="home-popular"><div className="section-heading"><div><div className="section-kicker">À DÉCOUVRIR</div><h2>Formations populaires</h2></div>
      <button className="text-link" onClick={catalog}>Voir tout <Icon name="arrow" size={16}/></button></div>
      <div className="course-grid">{popular.map((m,i) => <CourseCard key={m.id} data={data} module={m} index={i} open={open}/>)}</div>
      {!popular.length && <p className="empty">Aucune formation publiée pour le moment.</p>}
    </section>
    <section className="public-team"><div className="section-heading"><div><div className="section-kicker">L’ÉQUIPE</div><h2>Rencontrez les formateurs</h2></div>
      <button className="text-link" onClick={() => openTrainer()}>Tous les formateurs <Icon name="arrow" size={16}/></button></div>
      <div className="public-news-grid">{data.trainers.filter(t => t.status==='approved').slice(0,3).map(t => <article key={t.id} className="product-panel">
        <Avatar person={t} size={52}/><h3>{t.name}</h3><p>{t.specialty}</p>
        <button className="text-link" onClick={() => openTrainer(t.id)}>Voir le profil <Icon name="arrow" size={16}/></button></article>)}</div>
    </section>
    <section className="public-news"><div className="section-heading"><div><div className="section-kicker">LE CENTRE FORMA</div><h2>Actualités et annonces</h2></div>
      <button className="text-link" onClick={() => explore('sessions')}>Voir l’agenda <Icon name="arrow" size={16}/></button></div>
      <div className="public-news-grid">{upcoming.slice(0,3).map(s => <article key={s.id} className="product-panel">
        <div className="section-kicker">SÉANCE À L’AGENDA</div><h3>{data.modules.find(m => m.id===s.moduleId)?.title}</h3>
        <p>{new Date(s.start).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'})}</p>
        <button className="text-link" onClick={() => openSession(s.id)}>Consulter la séance <Icon name="arrow" size={16}/></button></article>)}</div>
      {!upcoming.length && <p>Aucune séance annoncée pour le moment.</p>}
    </section>
  </>;
}
export function PublicInfo({data,page,personId,openTrainer,back,openCourse,action}) {
  const [sent,setSent]=React.useState(false);
  const selected=data.trainers.find(t => t.id===personId && t.status==='approved');
  if (page==='formateurs' && personId) {
    if (!selected) return <section className="product-empty">Formateur introuvable. <button onClick={back}>Retour aux formateurs</button></section>;
    const courses=data.modules.filter(m => m.trainerId===selected.id && m.status==='approved');
    return <div className="learner-course-page"><button className="text-button" onClick={back}><Icon name="back" size={16}/> Retour</button>
      <section className="profile-workspace"><div className="profile-cover"/><div className="profile-identity">
        <div className="profile-avatar"><Avatar person={selected} size={90}/></div><div><div className="section-kicker">FORMATEUR</div><h1>{selected.name}</h1><p>{selected.specialty}</p></div></div>
        <div className="profile-content"><h2>Parcours et expertise</h2><p>{selected.qualifications || 'Parcours non renseigné.'}</p></div></section>
      <div className="home-section-title"><h2>Formations de {selected.name.split(' ')[0]}</h2></div>
      <div className="course-grid">{courses.map((m,i) => <CourseCard key={m.id} data={data} module={m} index={i} open={openCourse}/>)}</div>
      {!courses.length && <p className="home-empty">Aucune formation publiée pour le moment.</p>}</div>;
  }
  if (page==='formateurs') return <><div className="page-heading"><div className="section-kicker">L’ÉQUIPE</div><h1>Nos formateurs</h1></div>
    <div className="people-grid">{data.trainers.filter(t => t.status==='approved').map(t => <article className="panel person-card" key={t.id}>
      <Avatar person={t} size={72}/><h2>{t.name}</h2><p>{t.specialty}</p><p>{t.qualifications}</p>
      <button className="secondary" onClick={() => openTrainer(t.id)}>Voir le profil <Icon name="arrow" size={16}/></button></article>)}</div></>;
  if (page==='contact') return <section className="panel info-panel"><div className="section-kicker">CONTACT</div><h1>Contacter Forma</h1>
    {sent ? <p className="alert">Votre message a été enregistré.</p> : <form onSubmit={async e => {e.preventDefault();const b=Object.fromEntries(new FormData(e.currentTarget));if(await action('contact',b)) setSent(true);}}>
      <label>Votre nom<input name="name" required/></label><label>Adresse e-mail<input name="email" type="email" required/></label>
      <label>Message<textarea name="message" required rows="5"/></label><button>Envoyer le message</button></form>}</section>;
  return <div className="learner-course-page"><section className="learner-course-banner"><div><div className="section-kicker">À PROPOS</div><h1>Le centre Forma</h1>
    <p>Un espace pour découvrir les formations, rencontrer les formateurs et suivre ses séances.</p></div></section>
    <div className="product-split"><section className="product-panel"><h2>Notre fonctionnement</h2><p>Les formateurs structurent leurs modules en chapitres. Les programmes validés sont proposés sous forme de séances en présentiel ou à distance.</p></section>
      <section className="product-panel"><h2>Le centre en chiffres</h2><p>{data.modules.filter(m => m.status==='approved').length} formations publiées · {data.trainers.filter(t => t.status==='approved').length} formateurs</p></section></div>
    <section className="product-panel"><h2>Rencontrer l’équipe</h2><p>Consultez les spécialités et les parcours de nos formateurs.</p>
      <button className="secondary" onClick={() => openTrainer()}>Découvrir les formateurs <Icon name="arrow" size={16}/></button></section></div>;
}
