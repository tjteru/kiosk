import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import db from './database.js';
import contentRouter from './routes/content.js';
import kioskRouter from './routes/kiosks.js';
import scheduleRouter from './routes/schedules.js';
import { handleKioskConnection } from './websocket.js';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/content', contentRouter);
app.use('/api/kiosks', kioskRouter);
app.use('/api/schedules', scheduleRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// WebSocket connection handling
wss.on('connection', (ws, req) => {
  handleKioskConnection(ws, req, wss);
});

server.listen(PORT, () => {
  console.log(`Kiosk Server running on port ${PORT}`);
  console.log(`WebSocket server available at ws://localhost:${PORT}/ws`);
});

// Cleanup offline kiosks periodically
setInterval(() => {
  const timeout = Date.now() - 30000; // 30 seconds
  db.prepare('UPDATE kiosks SET status = ? WHERE last_seen < ?').run('offline', timeout);
}, 10000);

export { wss };
