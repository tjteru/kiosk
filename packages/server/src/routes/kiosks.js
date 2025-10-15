import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database.js';

const router = express.Router();

// Get all kiosks
router.get('/', (req, res) => {
  try {
    const kiosks = db.prepare('SELECT * FROM kiosks ORDER BY name').all();
    res.json(kiosks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single kiosk
router.get('/:id', (req, res) => {
  try {
    const kiosk = db.prepare('SELECT * FROM kiosks WHERE id = ?').get(req.params.id);
    if (!kiosk) {
      return res.status(404).json({ error: 'Kiosk not found' });
    }
    res.json(kiosk);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update kiosk
router.put('/:id', (req, res) => {
  try {
    const { name, description, group_id } = req.body;

    db.prepare(`
      UPDATE kiosks
      SET name = COALESCE(?, name),
          description = COALESCE(?, description),
          group_id = COALESCE(?, group_id)
      WHERE id = ?
    `).run(name, description, group_id, req.params.id);

    const kiosk = db.prepare('SELECT * FROM kiosks WHERE id = ?').get(req.params.id);
    res.json(kiosk);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete kiosk
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM kiosks WHERE id = ?').run(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Kiosk groups
router.get('/groups/all', (req, res) => {
  try {
    const groups = db.prepare('SELECT * FROM kiosk_groups ORDER BY name').all();
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/groups', (req, res) => {
  try {
    const { name, description } = req.body;
    const id = uuidv4();

    db.prepare(`
      INSERT INTO kiosk_groups (id, name, description)
      VALUES (?, ?, ?)
    `).run(id, name, description || null);

    const group = db.prepare('SELECT * FROM kiosk_groups WHERE id = ?').get(id);
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
