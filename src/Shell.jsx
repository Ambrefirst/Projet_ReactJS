import React from 'react';
import { Icon } from './Icons.jsx';
import { Avatar } from './Artwork.jsx';

const icons={home:'grid',catalogue:'book',formateurs:'users',trainers:'users',about:'globe',contact:'user',users:'users',statistics:'chart',evaluations:'check',notifications:'bell',settings:'filter',dashboard:'grid',reviews:'book',domains:'layers',domaines:'layers',profile:'user',modules:'layers',sessions:'calendar',quizzes:'chart',presence:'activity',learning:'graduation'};
export function Shell({role,page,nav,navigate,identity,openAccess,openAccount,signOut,children}) {
  const current=nav[role].find(([p]) => p===page)?.[1] || 'Catalogue';
  return <div className={role==='public'?'app-shell public-shell':'app-shell workspace-shell role-'+role+' page-'+page}>
    <aside className="sidebar">
      <button className="logo-lockup" onClick={() => navigate('public','home')} aria-label="Forma, accueil">
        <span className="logo-mark"><Icon name="graduation" size={27}/></span>
        <span>FORMA<small>Centre de Formation Digital</small></span>
      </button>
      {role!=='public' && identity && <div className="side-person"><Avatar person={identity} size={64}/>
        <div><strong>{identity.name}</strong><small>{{trainer:'Formateur',admin:'Administrateur',learner:'Apprenant'}[role]}</small></div></div>}
      <div className="side-caption">{role==='public'?'DÉCOUVRIR':'ESPACE PERSONNEL'}</div>
      <nav className="side-nav" aria-label="Navigation principale">
        {nav[role].map(([p,label]) => <button key={p} title={label} aria-label={label} className={page===p?'active':''} onClick={() => navigate(role,p)} aria-current={page===p?'page':undefined}>
          <Icon name={icons[p]}/><span>{label}</span>{page===p && <i/>}
        </button>)}
      </nav>
      <div className="side-bottom">
        <button className="account-button" onClick={identity?openAccount:openAccess} title={identity?'Mon espace':'Connexion'} aria-label={identity?'Mon espace':'Connexion'}>
          {identity ? <Avatar person={identity} size={39}/> : <span className="side-avatar"><Icon name="user" size={21}/></span>}
          <span className="account-label"><strong>{identity?.name || 'Se connecter'}</strong><small>{identity ? 'Mon espace personnel' : 'Accéder à mon espace'}</small></span>
        </button>
        {identity && <button className="signout" onClick={signOut} title="Déconnexion" aria-label="Déconnexion"><Icon name="logout" size={18}/><span>Déconnexion</span></button>}
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb"><span>Forma</span><span className="crumb-divider">/</span><strong>{current}</strong></div>
        {role!=='public' ? <button className="notification-button secondary" aria-label={role==='trainer'?'Consulter les notifications':role==='admin'?'Demandes de validation':'Ouvrir mon profil'}
          onClick={() => navigate(role,role==='trainer'?'notifications':role==='admin'?'reviews?status=pending':'profile')}><Icon name={role==='learner'?'user':'bell'} size={19}/></button> :
          <button className="top-account secondary" onClick={identity?openAccount:openAccess}><Icon name="user" size={16}/>{identity?'Mon espace':'Connexion'}</button>}
      </header>
      <main className="workspace-main">{children}</main>
      <footer className="workspace-footer">Forma · Centre de formation</footer>
    </div>
  </div>;
}
