import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { seed } from './seed.js';

const directory = fileURLToPath(new URL('../data/', import.meta.url));
const file = fileURLToPath(new URL('../data/state.json', import.meta.url));
let pool;
if (process.env.DB_HOST) {
  const mysql = await import('mysql2/promise');
  pool = mysql.createPool({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME || 'centre_formation' });
  await pool.query('CREATE TABLE IF NOT EXISTS app_state (id INT PRIMARY KEY, payload LONGTEXT NOT NULL)');
  await pool.query('INSERT IGNORE INTO app_state (id,payload) VALUES (1,?)', [JSON.stringify(seed())]);
}
let state;
if (!pool) {
  await mkdir(directory, { recursive: true });
  try { state = JSON.parse(await readFile(file, 'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    state = seed();
    await writeFile(file, JSON.stringify(state, null, 2));
  }
}
let queue = Promise.resolve();
export function update(fn) {
  const operation = queue.then(async () => {
    if (pool) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [rows] = await connection.query('SELECT payload FROM app_state WHERE id=1 FOR UPDATE');
        const draft = JSON.parse(rows[0].payload);
        const result = await fn(draft);
        await connection.query('UPDATE app_state SET payload=? WHERE id=1', [JSON.stringify(draft)]);
        await connection.commit();
        return result;
      } catch (error) { await connection.rollback(); throw error; }
      finally { connection.release(); }
    }
    const draft = structuredClone(state);
    const result = await fn(draft);
    await writeFile(file + '.tmp', JSON.stringify(draft, null, 2));
    await rename(file + '.tmp', file);
    state = draft;
    return result;
  });
  queue = operation.catch(() => {});
  return operation;
}
export function read() {
  return queue.then(async () => {
    if (pool) {
      const [rows] = await pool.query('SELECT payload FROM app_state WHERE id=1');
      return JSON.parse(rows[0].payload);
    }
    return structuredClone(state);
  });
}
export async function close() {
  await queue;
  if (pool) await pool.end();
}
