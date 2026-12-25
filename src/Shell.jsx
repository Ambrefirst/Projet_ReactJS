import React from 'react';
import { Icon } from './Icons.jsx';

const icons={catalogue:'book',dashboard:'grid',reviews:'check',domains:'layers',domaines:'layers',profile:'user',modules:'layers',sessions:'calendar',quizzes:'chart',presence:'activity',learning:'graduation'};
export function Shell({role,page,nav,navigate,identity,openAccess,openAccount,signOut,children}) {
  const current=nav[role].find(([p]) => p===page)?.[1] || 'Catalogue';
  return <div className="app-shell">
    <aside className="sidebar">
      <button className="logo-lockup" onClick={() => navigate('public','catalogue')} aria-label="Forma, accueil">
        <span className="logo-mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 8 24 4v6L7 14zM7 16l13-3v6L7 22zM7 24l7-2v6l-7 2z" fill="currentColor"/></svg></span>
        <span>Forma<small>Centre de formation</small></span>
      </button>
      <div className="side-caption">{role==='public'?'DÉCOUVRIR':'ESPACE PERSONNEL'}</div>
      <nav className="side-nav" aria-label="Navigation principale">
        {nav[role].map(([p,label]) => <button key={p} title={label} aria-label={label} className={page===p?'active':''} onClick={() => navigate(role,p)} aria-current={page===p?'page':undefined}>
          <Icon name={icons[p]}/><span>{label}</span>{page===p && <i/>}
        </button>)}
      </nav>
      <div className="side-bottom">
        <button className="account-button" onClick={identity?openAccount:openAccess} title={identity?'Mon espace':'Connexion'} aria-label={identity?'Mon espace':'Connexion'}>
          <span className="side-avatar">{identity?.photo ? <img src={identity.photo} alt=""/> : identity ? identity.name.split(' ').map(x => x[0]).slice(0,2).join('').toUpperCase() : <Icon name="user" size={21}/>}</span>
          <span className="account-label"><strong>{identity?.name || 'Se connecter'}</strong><small>{identity ? 'Mon espace personnel' : 'Accéder à mon espace'}</small></span>
        </button>
        {identity && <button className="signout" onClick={signOut} title="Quitter le profil" aria-label="Quitter le profil">↪</button>}
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb"><span>Forma</span><span className="crumb-divider">/</span><strong>{current}</strong></div>
        <button className="top-account secondary" onClick={identity?openAccount:openAccess}><Icon name="user" size={16}/>{identity?'Mon espace':'Connexion'}</button>
      </header>
      <main className="workspace-main">{children}</main>
      <footer className="workspace-footer">Forma · Centre de formation</footer>
    </div>
  </div>;
}
