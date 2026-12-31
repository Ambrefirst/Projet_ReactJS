import React, { useEffect, useState } from 'react';

export function Presence({data, role, trainer, registration, action, sessionId, navigate}) {
  const [now,setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const rounds = data.attendanceRounds || [];
  const name = id => data.registrations.find(r => r.id===id)?.name || 'Apprenant';
  const sessionName = id => {
    const session=data.sessions.find(s => s.id===id);
    return data.modules.find(m => m.id===session?.moduleId)?.title || 'Séance';
  };
  if (role==='learner') {
    const email=data.learners.find(r => r.id===registration)?.email;
    const ids=data.registrations.filter(r => email && r.email===email).map(r => r.id);
    return rounds.flatMap(r => r.registrationIds.filter(id => ids.includes(id) && Date.parse(r.deadline)>now).map(id =>
      <section className="panel presence-alert live-panel" key={r.id+id}>
        <span className="live-badge">● LIVE</span><h2>Vérification de présence</h2><p>{sessionName(r.sessionId)} · {Math.ceil((Date.parse(r.deadline)-now)/1000)} s restantes</p>
        {r.responses[id] ? <p className="presence-confirmed">Présence confirmée ✓</p> :
          <button onClick={() => action('presence-confirm',{roundId:r.id,registrationId:id})}>Je suis présent</button>}
      </section>));
  }
  if (role!=='trainer') return null;
  const sessions=data.sessions.filter(s => (!sessionId || s.id===sessionId) && data.modules.some(m => m.id===s.moduleId && m.trainerId===trainer));
  return <>
    {sessionId && <button className="text-button" onClick={() => navigate('trainer','presence')}>Toutes les présences</button>}<h1>Suivi des présences</h1>
    {sessions.map(s => {
      const history=rounds.filter(r => r.sessionId===s.id);
      const registrations=data.registrations.filter(r => r.sessionId===s.id);
      const active=now>=Date.parse(s.start) && now<Date.parse(s.end);
      return <article className="card" key={s.id}>
        <h2>{sessionName(s.id)}</h2><p>{new Date(s.start).toLocaleString('fr-FR')}</p>
        {s.mode!=='onsite' && <button disabled={!active || history.some(r => Date.parse(r.deadline)>now)} onClick={() => action('presence-start',{sessionId:s.id,trainerId:trainer,seconds:30})}>Lancer une vérification de 30 s</button>}
        {!active && <p>La vérification à distance est disponible pendant la séance.</p>}
        {history.map(r => <div className="detail" key={r.id}>
          <strong>Vérification du {new Date(r.started).toLocaleString('fr-FR')}</strong>
          <p>{Object.keys(r.responses).length} présents · {r.registrationIds.length-Object.keys(r.responses).length} sans réponse {Date.parse(r.deadline)>now ? '· en cours' : ''}</p>
          <p>Présents · {r.registrationIds.filter(id => r.responses[id]).map(id => name(id)+' · '+new Date(r.responses[id]).toLocaleTimeString('fr-FR')).join(', ') || 'Aucun'}</p>
          <p>Sans réponse · {r.registrationIds.filter(id => !r.responses[id]).map(name).join(', ') || 'Aucun'}</p>
        </div>)}
        {registrations.map(r => {
          const checks=history.filter(h => h.registrationIds.includes(r.id) && Date.parse(h.deadline)<=now);
          const count=checks.filter(h => h.responses[r.id]).length;
          return <div className="detail" key={r.id}><strong>{r.name}</strong>
            {r.mode==='online' ? <p>Taux de réponse · {checks.length ? Math.round(count/checks.length*100)+' %' : 'Aucune vérification'}</p> :
              <p>{data.onsiteAttendance?.includes(r.id) ? 'Présence notée' : <button disabled={now<Date.parse(s.start)} onClick={() => action('presence-onsite',{registrationId:r.id,trainerId:trainer})}>Noter la présence sur place</button>}</p>}
          </div>;
        })}
      </article>;
    })}
  </>;
}
