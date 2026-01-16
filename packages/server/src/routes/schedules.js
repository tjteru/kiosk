import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database.js';
import { broadcastContentUpdate } from '../websocket.js';

const router = express.Router();

// Get all schedules
router.get('/', (req, res) => {
  try {
    const schedules = db.prepare(`
      SELECT s.*, c.title as content_title, c.type as content_type
      FROM schedules s
      LEFT JOIN content c ON s.content_id = c.id
      ORDER BY s.created_at DESC
    `).all();
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get schedules for a specific target
router.get('/target/:type/:id', (req, res) => {
  try {
    const { type, id } = req.params;
    const schedules = db.prepare(`
      SELECT s.*, c.*
      FROM schedules s
      JOIN content c ON s.content_id = c.id
      WHERE s.target_type = ? AND s.target_id = ? AND s.active = 1
    `).all(type, id);
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create schedule
router.post('/', (req, res) => {
  try {
    const {
      content_id,
      target_type,
      target_id,
      rotation_weight,
      start_time,
      end_time,
      days_of_week
    } = req.body;

    const id = uuidv4();

    db.prepare(`
      INSERT INTO schedules (
        id, content_id, target_type, target_id,
        rotation_weight, start_time, end_time, days_of_week
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      content_id,
      target_type,
      target_id || '',
      rotation_weight || 'normal',
      start_time || null,
      end_time || null,
      days_of_week ? JSON.stringify(days_of_week) : null
    );

    const schedule = db.prepare('SELECT * FROM schedules WHERE id = ?').get(id);

    // Broadcast content update to affected kiosks
    broadcastContentUpdate(target_type, target_id);

    res.status(201).json(schedule);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update schedule
router.put('/:id', (req, res) => {
  try {
    const {
      content_id,
      rotation_weight,
      start_time,
      end_time,
      days_of_week,
      active
    } = req.body;

    const schedule = db.prepare('SELECT * FROM schedules WHERE id = ?').get(req.params.id);
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    // Explicitly handle undefined -> null conversion for sql.js compatibility
    // sql.js doesn't handle undefined bindings the same way as better-sqlite3
    const updateParams = {
      content_id: content_id !== undefined ? content_id : schedule.content_id,
      rotation_weight: rotation_weight !== undefined ? rotation_weight : schedule.rotation_weight,
      start_time: start_time !== undefined ? start_time : schedule.start_time,
      end_time: end_time !== undefined ? end_time : schedule.end_time,
      days_of_week: days_of_week !== undefined ? (days_of_week ? JSON.stringify(days_of_week) : null) : schedule.days_of_week,
      active: active !== undefined ? active : schedule.active
    };

    db.prepare(`
      UPDATE schedules
      SET content_id = ?,
          rotation_weight = ?,
          start_time = ?,
          end_time = ?,
          days_of_week = ?,
          active = ?
      WHERE id = ?
    `).run(
      updateParams.content_id,
      updateParams.rotation_weight,
      updateParams.start_time,
      updateParams.end_time,
      updateParams.days_of_week,
      updateParams.active,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM schedules WHERE id = ?').get(req.params.id);

    // Broadcast content update to affected kiosks
    broadcastContentUpdate(schedule.target_type, schedule.target_id);

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete schedule
router.delete('/:id', (req, res) => {
  try {
    const schedule = db.prepare('SELECT * FROM schedules WHERE id = ?').get(req.params.id);
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    db.prepare('DELETE FROM schedules WHERE id = ?').run(req.params.id);

    // Broadcast content update to affected kiosks
    broadcastContentUpdate(schedule.target_type, schedule.target_id);

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
