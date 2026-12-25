import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { read, update } from './store.js';
import { executeAction } from './actions.js';
import { learnerProfiles } from './profiles.js';

const app = express();
const server = createServer(app);
const io = new Server(server);
app.use(express.json({ limit: '2mb' }));
app.get('/api/state', async (_req, res) => {
  const state=await read();
  res.json({...state,learners:learnerProfiles(state)});
});
app.post('/api/actions/:action', async (req, res) => {
  try {
    const result = await update(state => {
      const b = req.body || {};
      return executeAction(state, req.params.action, b);
    });
    io.emit('state-changed', { action: req.params.action });
    res.json(result);
  } catch (error) { res.status(400).json({ error: error.message }); }
});
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
app.use(express.static(root));
app.get('/{*path}', (_req, res) => res.sendFile(path.join(root, 'index.html')));
server.listen(3001, '127.0.0.1', () => console.log('API : http://127.0.0.1:3001'));
