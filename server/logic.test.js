import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from './seed.js';
import { duration, enroll, rate, score } from './logic.js';

test('durée des chapitres', () => assert.equal(duration(seed().modules[0]), 160));
test('inscriptions, doublons et capacité', () => {
  const s=seed(); s.sessions[0].capacity=1;
  const p={name:'Test',email:'a@example.test',phone:'123'};
  enroll(s,'s1',p,'online');
  assert.throws(() => enroll(s,'s1',p,'online'), /déjà/);
  assert.throws(() => enroll(s,'s1',{...p,email:'b@example.test'},'online'), /complète/);
});
test('évaluation après la séance une seule fois', () => {
  const s=seed(); const r=enroll(s,'s1',{name:'Test',email:'a@example.test',phone:'123'},'online');
  assert.throws(() => rate(s,r.id,4,''), /terminée/);
  const later=Date.parse(s.sessions[0].end)+1;
  rate(s,r.id,4,'Bien',later);
  assert.throws(() => rate(s,r.id,5,'',later), /déjà/);
});
test('score pondéré', () => assert.equal(score([{correct:0,points:2},{correct:1,points:3}],[0,0]),2));
