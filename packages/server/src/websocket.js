import db from './database.js';
import { v4 as uuidv4 } from 'uuid';
import { getContentForKiosk } from './scheduler.js';

const connections = new Map();

export function handleKioskConnection(ws, req, wss) {
  let kioskId = null;

  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data.toString());

      switch (message.type) {
        case 'register':
          kioskId = message.kioskId || uuidv4();

          // Update or insert kiosk
          const existing = db.prepare('SELECT id FROM kiosks WHERE id = ?').get(kioskId);

          if (existing) {
            db.prepare('UPDATE kiosks SET last_seen = ?, status = ? WHERE id = ?')
              .run(Date.now(), 'online', kioskId);
          } else {
            db.prepare('INSERT INTO kiosks (id, name, last_seen, status) VALUES (?, ?, ?, ?)')
              .run(kioskId, message.name || `Kiosk ${kioskId.slice(0, 8)}`, Date.now(), 'online');
          }

          connections.set(kioskId, ws);

          ws.send(JSON.stringify({
            type: 'registered',
            kioskId: kioskId
          }));

          // Send initial content
          sendContentToKiosk(kioskId, ws);
          break;

        case 'heartbeat':
          if (kioskId) {
            db.prepare('UPDATE kiosks SET last_seen = ? WHERE id = ?')
              .run(Date.now(), kioskId);

            ws.send(JSON.stringify({ type: 'heartbeat_ack' }));
          }
          break;

        case 'content_displayed':
          // Log content display for analytics (future feature)
          console.log(`Kiosk ${kioskId} displayed content ${message.contentId}`);
          break;
      }
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  });

  ws.on('close', () => {
    if (kioskId) {
      db.prepare('UPDATE kiosks SET status = ? WHERE id = ?').run('offline', kioskId);
      connections.delete(kioskId);
      console.log(`Kiosk ${kioskId} disconnected`);
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
}

function sendContentToKiosk(kioskId, ws) {
  const content = getContentForKiosk(kioskId);

  ws.send(JSON.stringify({
    type: 'content_update',
    content: content
  }));
}

export function broadcastContentUpdate(targetType, targetId) {
  if (targetType === 'all') {
    connections.forEach((ws, kioskId) => {
      sendContentToKiosk(kioskId, ws);
    });
  } else if (targetType === 'kiosk') {
    const ws = connections.get(targetId);
    if (ws) {
      sendContentToKiosk(targetId, ws);
    }
  } else if (targetType === 'group') {
    const kiosks = db.prepare('SELECT id FROM kiosks WHERE group_id = ?').all(targetId);
    kiosks.forEach(kiosk => {
      const ws = connections.get(kiosk.id);
      if (ws) {
        sendContentToKiosk(kiosk.id, ws);
      }
    });
  }
}
