import React, { useEffect, useState } from 'react';
import { QuizPlayer } from './QuizPlayer.jsx';
import { Icon } from './Icons.jsx';

export function LiveSession({data,sessionId,learner,action,back}) {
  const [now,setNow]=useState(Date.now());
  useEffect(() => {const timer=setInterval(() => setNow(Date.now()),1000);return () => clearInterval(timer);},[]);
  const session=data.sessions.find(s => s.id===sessionId);
  const registration=data.registrations.find(r => r.sessionId===sessionId && r.email===learner?.email);
  if (!session || !registration) return <p className="empty">Séance indisponible.</p>;
  const module=data.modules.find(m => m.id===session.moduleId);
  const round=[...(data.attendanceRounds || [])].reverse().find(r => r.sessionId===sessionId && r.registrationIds.includes(registration.id) && Date.parse(r.deadline)>now);
  const confirmed=data.attendanceRounds?.some(r => r.sessionId===sessionId && r.responses[registration.id]);
  const quizzes=data.quizzes.filter(q => q.sessionId===sessionId);
  const seconds=Math.max(0,Math.ceil((Date.parse(session.end)-now)/1000));
  const clock=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n => String(n).padStart(2,'0')).join(':');
  return <>
    <button className="text-button" onClick={back}><Icon name="back" size={16}/> Mes inscriptions</button>
    <section className="live-session">
      <header><span className="live-badge">{now<Date.parse(session.start)?'À venir':seconds?'● LIVE':'Terminée'}</span><strong>{module?.title}</strong><span><Icon name="clock" size={16}/> {clock}</span></header>
      <div className="live-columns"><article className="live-presence"><h2>Vérifiez votre présence</h2>
        <div className="presence-symbol"><Icon name="check" size={38}/></div>
        <p>{confirmed?'Présence confirmée.':'Vous êtes inscrit à cette séance.'}</p>
        {round && !round.responses[registration.id] ? <><p>{Math.ceil((Date.parse(round.deadline)-now)/1000)} s restantes</p>
          <button onClick={() => action('presence-confirm',{roundId:round.id,registrationId:registration.id})}>Je suis présent</button></> :
          <small>{confirmed?'Confirmation enregistrée':'En attente de vérification'}</small>}
      </article><div className="live-quiz">
        {quizzes.map(q => <QuizPlayer key={q.id} quiz={q} registration={registration.id} action={action}
          attempt={data.attempts.find(a => a.quizId===q.id && a.registrationId===registration.id)}/>)}
        {!quizzes.length && <article className="live-presence"><h2>QCM</h2><p>Aucune évaluation publiée pour cette séance.</p></article>}
      </div></div>
    </section>
  </>;
}
