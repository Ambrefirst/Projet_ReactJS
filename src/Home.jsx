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
export function Home({data,open,search,catalog,explore}) {
  const [query,setQuery]=React.useState('');
  const popular=data.modules.filter(m => m.status==='approved').slice(0,4);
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
    <div className="explore-links" aria-label="Explorer le centre">
      <button className="secondary" onClick={() => explore('domaines')}><Icon name="layers" size={17}/> Domaines</button>
      <button className="secondary" onClick={() => explore('sessions')}><Icon name="calendar" size={17}/> Prochaines séances</button>
    </div>
    <section className="home-popular"><div className="section-heading"><div><div className="section-kicker">À DÉCOUVRIR</div><h2>Formations populaires</h2></div>
      <button className="text-link" onClick={catalog}>Voir tout <Icon name="arrow" size={16}/></button></div>
      <div className="course-grid">{popular.map((m,i) => <CourseCard key={m.id} data={data} module={m} index={i} open={open}/>)}</div>
      {!popular.length && <p className="empty">Aucune formation publiée pour le moment.</p>}
    </section>
  </>;
}
export function PublicInfo({data,page,openCatalog,action}) {
  const [sent,setSent]=React.useState(false);
  if (page==='formateurs') return <><div className="page-heading"><div className="section-kicker">L’ÉQUIPE</div><h1>Nos formateurs</h1></div>
    <div className="people-grid">{data.trainers.filter(t => t.status==='approved').map(t => <article className="panel person-card" key={t.id}>
      <Avatar person={t} size={72}/><h2>{t.name}</h2><p>{t.specialty}</p><p>{t.qualifications}</p>
      <button className="secondary" onClick={openCatalog}>Explorer le catalogue</button></article>)}</div></>;
  if (page==='contact') return <section className="panel info-panel"><div className="section-kicker">CONTACT</div><h1>Contacter Forma</h1>
    {sent ? <p className="alert">Votre message a été enregistré.</p> : <form onSubmit={async e => {e.preventDefault();const b=Object.fromEntries(new FormData(e.currentTarget));if(await action('contact',b)) setSent(true);}}>
      <label>Votre nom<input name="name" required/></label><label>Adresse e-mail<input name="email" type="email" required/></label>
      <label>Message<textarea name="message" required rows="5"/></label><button>Envoyer le message</button></form>}</section>;
  return <section className="panel info-panel"><div className="section-kicker">À PROPOS</div><h1>Le centre Forma</h1>
    <p>Forma rassemble les programmes, les séances et le suivi pédagogique d’un centre de formation.</p>
    <button onClick={openCatalog}>Découvrir les formations <Icon name="arrow" size={17}/></button></section>;
}
