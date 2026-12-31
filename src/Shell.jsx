import React from 'react';
import { Icon } from './Icons.jsx';
import { Avatar } from './Artwork.jsx';

const icons={home:'grid',catalogue:'book',formateurs:'users',trainers:'users',about:'globe',contact:'user',users:'users',statistics:'chart',evaluations:'check',notifications:'bell',settings:'filter',dashboard:'grid',reviews:'book',domains:'layers',domaines:'layers',profile:'user',modules:'layers',sessions:'calendar',quizzes:'chart',presence:'activity',learning:'graduation'};
export function Shell({role,page,nav,navigate,identity,openAccess,openAccount,signOut,children}) {
  const workspaceRole=role==='public' && identity ? identity.role : role;
  const discovery=workspaceRole!=='public' && role==='public';
  const current=nav[role].find(([p]) => p===page)?.[1] || 'Catalogue';
  const navButton=(r,p,label,active) => <button key={r+p} title={label} aria-label={label} className={active?'active':''} onClick={() => navigate(r,p)} aria-current={active?'page':undefined}>
    <Icon name={icons[p]}/><span>{label}</span>{active && <i/>}</button>;
  return <div className={workspaceRole==='public'?'app-shell public-shell':'app-shell workspace-shell role-'+workspaceRole+' page-'+page}>
    <aside className="sidebar">
      <button className="logo-lockup" onClick={() => navigate('public','home')} aria-label="Forma, accueil">
        <span className="logo-mark"><Icon name="graduation" size={27}/></span>
        <span>FORMA<small>Centre de Formation Digital</small></span>
      </button>
      <div className="side-caption">{workspaceRole==='public'?'DÉCOUVRIR':'ESPACE PERSONNEL'}</div>
      <nav className="side-nav" aria-label="Navigation principale">
        {nav[workspaceRole].map(([p,label]) => navButton(workspaceRole,p,label,!discovery && page===p))}
      </nav>
      {workspaceRole!=='public' && <><div className="side-caption discovery-caption">DÉCOUVRIR FORMA</div>
        <nav className="side-nav discovery-nav" aria-label="Découvrir Forma">
          {nav.public.map(([p,label]) => navButton('public',p,label,discovery && page===p))}
        </nav></>}
      <div className="side-bottom">
        <button className="account-button" onClick={identity?openAccount:openAccess} title={identity?(workspaceRole==='admin'?'Mon espace':'Mon profil'):'Connexion'} aria-label={identity?(workspaceRole==='admin'?'Mon espace':'Mon profil'):'Connexion'}>
          {identity ? <Avatar person={identity} size={39}/> : <span className="side-avatar"><Icon name="user" size={21}/></span>}
          <span className="account-label"><strong>{identity?.name || 'Se connecter'}</strong><small>{identity ? (workspaceRole==='admin'?'Mon espace':'Mon profil') : 'Accéder à mon espace'}</small></span>
        </button>
        {identity && <button className="signout" onClick={signOut} title="Déconnexion" aria-label="Déconnexion"><Icon name="logout" size={18}/><span>Déconnexion</span></button>}
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb"><span>Forma</span><span className="crumb-divider">/</span><strong>{current}</strong></div>
        {workspaceRole!=='public' ? <button className="notification-button secondary" aria-label={workspaceRole==='trainer'?'Consulter les notifications':workspaceRole==='admin'?'Demandes de validation':'Ouvrir mon profil'}
          onClick={() => navigate(workspaceRole,workspaceRole==='trainer'?'notifications':workspaceRole==='admin'?'reviews?status=pending':'profile')}><Icon name={workspaceRole==='learner'?'user':'bell'} size={19}/></button> :
          <button className="top-account secondary" onClick={identity?openAccount:openAccess}><Icon name="user" size={16}/>{identity?'Mon espace':'Connexion'}</button>}
      </header>
      <main className="workspace-main">{children}</main>
      <footer className="workspace-footer">Forma · Centre de formation</footer>
    </div>
  </div>;
}
