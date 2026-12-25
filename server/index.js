import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { read, update } from './store.js';
import { executeAction } from './actions.js';

const app = express();
app.use(express.json({ limit: '2mb' }));
app.get('/api/state', async (_req, res) => res.json(await read()));
app.post('/api/actions/:action', async (req, res) => {
  try {
    const result = await update(state => {
      const b = req.body || {};
      return executeAction(state, req.params.action, b);
    });
    res.json(result);
  } catch (error) { res.status(400).json({ error: error.message }); }
});
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
app.use(express.static(root));
app.get('/{*path}', (_req, res) => res.sendFile(path.join(root, 'index.html')));
app.listen(3001, '127.0.0.1', () => console.log('API : http://127.0.0.1:3001'));
