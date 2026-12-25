import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

if (!process.env.DB_TEST_HOST || !process.env.DB_TEST_NAME?.endsWith('_test') || !process.env.DB_TEST_USER) {
  throw Error('Définir DB_TEST_HOST, DB_TEST_NAME (suffixe _test) et DB_TEST_USER pour une base de test dédiée.');
}
process.env.DB_HOST = process.env.DB_TEST_HOST;
process.env.DB_PORT = process.env.DB_TEST_PORT || '3306';
process.env.DB_USER = process.env.DB_TEST_USER;
process.env.DB_PASSWORD = process.env.DB_TEST_PASSWORD || '';
process.env.DB_NAME = process.env.DB_TEST_NAME;
const { read, update, close } = await import('./store.js');
const id = randomUUID();
try {
  const before = await read();
  assert.ok(Array.isArray(before.modules));
  await update(state => state.domains.push({ id, name: 'Test temporaire', children: [] }));
  const after = await read();
  assert.ok(after.domains.some(d => d.id === id));
  console.log('MySQL/MariaDB : lecture et écriture persistante réussies.');
} finally {
  await update(state => { state.domains = state.domains.filter(d => d.id !== id); });
  await close();
}
