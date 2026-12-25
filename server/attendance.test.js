import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from './seed.js';
import { startCheck, confirmCheck, participated, markOnsite } from './attendance.js';

test('vérification à distance, délai et participation', () => {
  const state=seed();
  const now=Date.parse(state.sessions.find(s => s.id==='live').start)+1000;
  const round=startCheck(state,'live','t1',now,30);
  assert.deepEqual(round.registrationIds,['r-live']);
  assert.throws(() => startCheck(state,'live','t1',now+1000), /déjà/);
  assert.throws(() => confirmCheck(state,round.id,'r0',now+1000), /indisponible/);
  confirmCheck(state,round.id,'r-live',now+1000);
  assert.equal(participated(state,'r-live'),true);
  assert.throws(() => confirmCheck(state,round.id,'r-live',now+2000), /déjà/);
  assert.throws(() => confirmCheck(state,round.id,'r-live',now+31000), /expirée/);
});
test('présence sur place', () => {
  const state=seed();
  markOnsite(state,'r0','t1');
  assert.equal(participated(state,'r0'),true);
});
