export function learnerProfiles(state) {
  const profiles=[...(state.learners || [])];
  for (const registration of state.registrations) {
    if (!profiles.some(p => p.email===registration.email)) {
      profiles.push({id:registration.id,name:registration.name,email:registration.email,phone:registration.phone});
    }
  }
  return profiles;
}

export function createLearner(state, body) {
  const name=body.name?.trim(), email=body.email?.trim().toLowerCase(), phone=body.phone?.trim();
  if (!name || !email || !phone) throw Error('Coordonnées requises');
  const existing=learnerProfiles(state).find(p => p.email===email);
  if (existing) throw Error('Profil déjà existant');
  state.learners ??= [];
  const profile={id:crypto.randomUUID(),name,email,phone};
  state.learners.push(profile);
  return profile;
}

export function updateLearner(state, id, name, phone) {
  const profile=learnerProfiles(state).find(p => p.id===id);
  if (!profile) throw Error('Profil inconnu');
  state.learners ??= [];
  if (!state.learners.some(p => p.id===profile.id)) state.learners.push(profile);
  for (const p of state.learners.filter(p => p.email===profile.email)) Object.assign(p,{name,phone});
  for (const r of state.registrations.filter(r => r.email===profile.email)) Object.assign(r,{name,phone});
}
