import React from 'react';
import { Icon } from './Icons.jsx';
import { Avatar } from './Artwork.jsx';

const icons={catalogue:'book',learning:'graduation',users:'users',trainers:'users',statistics:'chart',evaluations:'check',notifications:'bell',settings:'filter',dashboard:'grid',reviews:'book',domains:'layers',profile:'user',modules:'layers',sessions:'calendar',quizzes:'chart',presence:'activity'};
export function Shell({role,page,nav,navigate,identity,openAccess,openRegister,openAccount,signOut,children}) {
  if (role==='public') return <div className="forma-public">
    <header className="forma-public-header">
      <button className="public-brand" onClick={() => navigate('public','home')}><span className="logo-mark"><Icon name="graduation" size={25}/></span><strong>FORMA</strong></button>
      <nav aria-label="Navigation du site public">{nav.public.map(([p,label]) => <button key={p} className={page===p?'active':''} aria-current={page===p?'page':undefined} onClick={() => navigate('public',p)}>{label}</button>)}</nav>
      <button className="public-access" onClick={identity?openAccount:openAccess}><Icon name="user" size={17}/>{identity?'Accéder à mon espace':'Se connecter'}</button>
    </header>
    <main className="public-content">{children}</main>
    <footer className="forma-public-footer"><div><strong>FORMA</strong><p>Centre de Formation Digital</p></div>
      <nav aria-label="Informations et accès"><button onClick={() => navigate('public','about')}>À propos</button>
        <button onClick={() => navigate('public','contact')}>Contact</button>
        {identity ? <button onClick={openAccount}>Mon espace</button> : <><button onClick={openAccess}>Se connecter</button>
          <button onClick={openRegister}>Créer un compte</button></>}</nav></footer>
  </div>;
  const current=nav[role].find(([p]) => p===page)?.[1] || 'Tableau de bord';
  return <div className={'app-shell workspace-shell role-'+role+' page-'+page}>
    <aside className="sidebar">
      <button className="logo-lockup" onClick={() => navigate(role,'dashboard')} aria-label="Forma, tableau de bord">
        <span className="logo-mark"><Icon name="graduation" size={27}/></span>
        <span>FORMA<small>Centre de Formation Digital</small></span>
      </button>
      <div className="side-caption">ESPACE PERSONNEL</div>
      <nav className="side-nav" aria-label="Navigation principale">
        {[...nav[role].filter(([p]) => p!=='profile'),...nav[role].filter(([p]) => p==='profile')].map(([p,label]) => <button key={p} title={label} aria-label={label} className={page===p?'active':''} onClick={() => navigate(role,p)} aria-current={page===p?'page':undefined}>
          <Icon name={icons[p]}/><span>{label}</span>{page===p && <i/>}</button>)}
      </nav>
      <div className="side-bottom">
        <button className="account-button" onClick={() => navigate(role,role==='admin'?'dashboard':'profile')} title={role==='admin'?'Mon espace':'Mon profil'} aria-label={role==='admin'?'Mon espace':'Ouvrir mon profil'}>
          <Avatar person={identity} size={39}/><span className="account-label"><strong>{identity?.name}</strong><small>{{trainer:'Formateur',learner:'Apprenant',admin:'Administrateur'}[role]}</small></span>
        </button>
        <button className="signout" onClick={signOut} title="Déconnexion" aria-label="Déconnexion"><Icon name="logout" size={18}/><span>Déconnexion</span></button>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="breadcrumb"><span>Forma</span><span className="crumb-divider">/</span><strong>{current}</strong></div>
        <button className="notification-button secondary" aria-label={role==='trainer'?'Consulter les notifications':role==='admin'?'Demandes de validation':'Ouvrir mon profil'}
          onClick={() => navigate(role,role==='trainer'?'notifications':role==='admin'?'reviews?status=pending':'profile')}><Icon name={role==='learner'?'user':'bell'} size={19}/></button>
      </header>
      <main className="workspace-main">{children}</main>
      <footer className="workspace-footer">Forma · Centre de formation</footer>
    </div>
  </div>;
}
