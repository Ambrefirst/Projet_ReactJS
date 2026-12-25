import React, { useId } from 'react';
import { Icon } from './Icons.jsx';

export function HeroArt() {
  const id=useId().replace(/:/g,'');
  return <svg className="hero-art" viewBox="0 0 440 270" role="img" aria-label="Illustration de livres et d’un parcours de formation">
    <defs>
      <linearGradient id={id+'cover'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c9b7ff"/><stop offset="1" stopColor="#8068e8"/></linearGradient>
      <linearGradient id={id+'paper'} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f5efff"/><stop offset="1" stopColor="#c4b4f6"/></linearGradient>
      <filter id={id+'shadow'} x="-40%" y="-40%" width="180%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
    </defs>
    <ellipse cx="236" cy="230" rx="135" ry="20" fill="#151036" opacity=".4" filter={'url(#'+id+'shadow)'}/>
    <g fill="none" stroke="#c6b8ff" opacity=".27"><ellipse cx="235" cy="138" rx="179" ry="74" transform="rotate(-13 235 138)"/><ellipse cx="235" cy="138" rx="155" ry="99" transform="rotate(18 235 138)"/></g>
    <g transform="translate(87 130) rotate(-9 130 45)">
      <path d="M21 52 205 32l31 21-185 25Z" fill="#6250b9"/>
      <path d="m51 78 185-25v12L51 91Z" fill="#382b82"/>
      <path d="m58 77 172-23v8L58 85Z" fill="#d2c8f6"/>
      <path d="m21 52 30 26v13L21 64Z" fill="#7863d2"/>
      <path d="m32 34 170-21 30 19L57 56Z" fill="#a58cf8"/>
      <path d="m57 56 175-24v11L57 68Z" fill="#51409f"/>
      <path d="m64 56 162-22v7L64 63Z" fill="#e9ddff"/>
      <path d="m32 34 25 22v12L32 46Z" fill="#876be0"/>
    </g>
    <g transform="translate(116 43) rotate(-9 110 70)">
      <path d="M6 30 109 48 211 18l5 96-106 34L10 125Z" fill="#6a52c3"/>
      <path d="M12 23 109 42l2 97-95-23Z" fill={'url(#'+id+'paper)'}/>
      <path d="m109 42 98-30 4 97-100 30Z" fill="#ddd0ff"/>
      <path d="M12 19q48-4 97 23v89q-48-24-94-22Z" fill="#f0e9ff"/>
      <path d="M109 42q45-34 95-34l5 94q-50 2-100 29Z" fill={'url(#'+id+'cover)'}/>
      <path d="M109 42v89" stroke="#aa94ed" strokeWidth="2"/>
      <g stroke="#b6a2eb" strokeWidth="3" strokeLinecap="round"><path d="m27 39 61 14m-60-3 61 14m-61-3 48 11m-47 1 55 13"/></g>
      <g stroke="#f4edff" strokeWidth="3" strokeLinecap="round" opacity=".85"><path d="m132 52 53-20m-52 31 51-19m-50 31 39-15"/></g>
    </g>
    <g transform="translate(322 33) rotate(10)">
      <rect width="67" height="54" rx="13" fill="#d4f69b"/>
      <path d="m19 28 10 9 20-22" fill="none" stroke="#354529" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <g fill="#d6c9ff"><path d="m70 77 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><circle cx="365" cy="164" r="4"/><circle cx="91" cy="117" r="3"/></g>
  </svg>;
}

export function CourseArt({index=0,domain='',title='',image}) {
  const key=(title+' '+domain).toLowerCase();
  if (!image && key.includes('react')) return <div className="course-art tech-art" aria-hidden="true">
    <svg viewBox="-55 -55 110 110" className="react-mark"><g fill="none" stroke="currentColor" strokeWidth="3.5">
      {[0,60,120].map(a => <ellipse key={a} rx="46" ry="17" transform={'rotate('+a+')'}/>)}</g><circle r="6" fill="currentColor"/></svg>
  </div>;
  const photo=image || (key.includes('react')?'react':key.includes('data')?'data':key.includes('intelligence')?'ai':key.includes('management') || key.includes('projet')?'management':null);
  if (photo) return <div className="course-art photo-art" aria-hidden="true"><img src={photo.startsWith('data:')?photo:'/images/'+photo+'.jpg'} alt=""/></div>;
  const type=domain.toLowerCase().includes('management') ? 'chart' : domain.toLowerCase().includes('design') ? 'spark' : 'code';
  return <div className={'course-art art-'+index%4} aria-hidden="true">
    <span className="art-orbit orbit-one"/><span className="art-orbit orbit-two"/>
    <span className="art-tile tile-back"/><span className="art-tile tile-front"><Icon name={type} size={38}/></span>
    <span className="art-dot"/>
  </div>;
}

export function Avatar({person,size=42}) {
  const name=person?.name || '';
  const sample=person?.email?.endsWith('@example.test');
  const photo=person?.photo || (sample && name.toLowerCase().includes('ahmed') ? '/images/forma-trainer-reference.png' :
    sample ? '/images/'+(['avatar-other','avatar-woman','avatar-man'][Array.from(name).reduce((n,c)=>n+c.charCodeAt(0),0)%3])+'.jpg' : '');
  return <span className="person-avatar" style={{width:size,height:size}}>{photo?<img src={photo} alt=""/>:name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase() || <Icon name="user"/>}</span>;
}
