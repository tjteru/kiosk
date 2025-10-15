import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import db from '../database.js';
import { existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = join(__dirname, '../../uploads');
if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop();
    cb(null, `${uuidv4()}.${ext}`);
  }
});

const upload = multer({ storage });

// Get all content
router.get('/', (req, res) => {
  try {
    const content = db.prepare('SELECT * FROM content ORDER BY created_at DESC').all();
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single content item
router.get('/:id', (req, res) => {
  try {
    const content = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload content
router.post('/upload', upload.single('file'), (req, res) => {
  try {
    const { title, type, url, metadata } = req.body;
    const id = uuidv4();

    const filePath = req.file ? `/uploads/${req.file.filename}` : null;

    db.prepare(`
      INSERT INTO content (id, type, title, file_path, url, metadata)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, type, title, filePath, url || null, metadata ? JSON.stringify(metadata) : null);

    const content = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
    res.status(201).json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create content (without file upload)
router.post('/', (req, res) => {
  try {
    const { type, title, url, metadata } = req.body;
    const id = uuidv4();

    db.prepare(`
      INSERT INTO content (id, type, title, url, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, type, title, url || null, JSON.stringify(metadata || {}));

    const content = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
    res.status(201).json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update content
router.put('/:id', (req, res) => {
  try {
    const { title, url, metadata } = req.body;

    db.prepare(`
      UPDATE content
      SET title = COALESCE(?, title),
          url = COALESCE(?, url),
          metadata = COALESCE(?, metadata)
      WHERE id = ?
    `).run(title, url, metadata, req.params.id);

    const content = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete content
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM content WHERE id = ?').run(req.params.id);
    db.prepare('DELETE FROM schedules WHERE content_id = ?').run(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
