import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from './seed.js';
import { executeAction } from './actions.js';
import { startCheck, confirmCheck } from './attendance.js';
import { learnerProfiles } from './profiles.js';

test('validation du formateur et publication du module', () => {
  const state = seed();
  const run = (action, body) => executeAction(state, action, body);
  run('trainer', {name:'Test Formateur',email:'trainer@example.test',phone:'123',qualifications:'Formation',specialty:'Développement web'});
  const trainer = state.trainers.at(-1);
  const module = {trainerId:trainer.id,title:'Module test',description:'Découvrir les bases.',domain:'Informatique',specialty:'Développement web',chapters:[{title:'Chapitre',items:[{title:'Introduction',minutes:30}]}]};
  assert.throws(() => run('module', module), /incomplet/);
  run('trainer-review', {id:trainer.id,approve:true});
  run('module', module);
  const created = state.modules.at(-1);
  assert.equal(created.status, 'pending');
  assert.throws(() => run('module-review', {id:created.id,approve:false}), /Motif/);
  run('module-review', {id:created.id,approve:true});
  assert.equal(created.status, 'approved');
  run('module', {...created,title:'Version modifiée'});
  assert.equal(created.status, 'pending');
});

test('séance, inscription, QCM et évaluation', () => {
  const state = seed();
  const run = (action, body) => executeAction(state, action, body);
  run('session', {moduleId:'m1',start:new Date(Date.now()-3600000).toISOString(),minutes:120,price:100,capacity:1,mode:'online',chapters:[0],elements:[{chapter:0,item:0}]});
  const session = state.sessions.at(-1);
  const registration = run('enroll', {sessionId:session.id,name:'Test',email:'test@example.test',phone:'123',mode:'online'});
  run('quiz', {sessionId:session.id,questions:[{text:'Question',options:['Oui','Non'],correct:0,points:3}]});
  const quiz = state.quizzes.at(-1);
  const attempt = run('attempt', {quizId:quiz.id,registrationId:registration.id,answers:[0]});
  assert.equal(attempt.score, 3);
  assert.throws(() => run('attempt', {quizId:quiz.id,registrationId:registration.id,answers:[0]}), /indisponible/);
  assert.throws(() => run('rate', {registrationId:registration.id,stars:5}), /Participation/);
  const now = Date.parse(session.start) + 1000;
  const round = startCheck(state, session.id, 't1', now);
  confirmCheck(state, round.id, registration.id, now + 1000);
  session.end = new Date(Date.now()-1000).toISOString();
  run('rate', {registrationId:registration.id,stars:5,comment:'Bien'});
  assert.equal(state.ratings.at(-1).stars, 5);
});

test('mise à jour des coordonnées personnelles', () => {
  const state=seed();
  executeAction(state,'profile-update',{kind:'learner',id:'r0',name:'Lina Modifiée',phone:'123'});
  assert.equal(state.registrations.find(r => r.id==='r-live').name,'Lina Modifiée');
  executeAction(state,'profile-update',{kind:'trainer',id:'t1',name:'Ahmed Modifié',phone:'456'});
  assert.equal(state.trainers[0].phone,'456');
});
test('création d’un profil apprenant', () => {
  const state=seed();
  const profile=executeAction(state,'learner-create',{name:'Sam',email:'sam@example.test',phone:'123'});
  assert.ok(learnerProfiles(state).some(p => p.id===profile.id));
  assert.throws(() => executeAction(state,'learner-create',{name:'Sam',email:'SAM@example.test',phone:'123'}), /existant/);
});

test('gestion des domaines et cohérence des modules associés', () => {
  const state=seed();
  const run=(body) => executeAction(state,'domain',body);
  const domain=state.domains.find(d => d.name===state.modules[0].domain);
  const original=domain.name;
  const children=domain.children.join(', ');
  assert.throws(() => run({name:original,children}), /existe déjà/);
  assert.throws(() => run({id:domain.id,name:original,children:'Autre'}), /utilisé/);
  run({id:domain.id,name:'Domaine renommé',children});
  assert.equal(state.modules[0].domain,'Domaine renommé');
  run({name:'Nouveau domaine',children:'Premier, Second, Premier'});
  assert.deepEqual(state.domains.at(-1).children,['Premier','Second']);
});

test('les séances conservent leur programme après modification du module', () => {
  const state=seed();
  const original=structuredClone(state.modules[0]);
  const run=(action,body) => executeAction(state,action,body);
  run('session',{moduleId:original.id,start:new Date(Date.now()+86400000).toISOString(),minutes:60,price:100,capacity:5,mode:'online',chapters:[0],elements:[{chapter:0,item:0}]});
  const session=state.sessions.at(-1);
  const changed=structuredClone(original);
  changed.description ||= 'Description du module';
  changed.chapters[0].items[0].title='Nouveau contenu';
  run('module',changed);
  assert.deepEqual(session.chapterSnapshot,original.chapters);
  assert.equal(state.modules[0].status,'pending');
});
