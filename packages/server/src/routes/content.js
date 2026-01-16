import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import db from '../database.js';
import { existsSync, mkdirSync, unlinkSync } from 'fs';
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

// Upload collection (multiple images)
router.post('/upload-collection', upload.array('files', 50), (req, res) => {
  try {
    const { title, displayDuration } = req.body;
    const id = uuidv4();
    const duration = parseInt(displayDuration) || 5;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Build images array for metadata
    const images = req.files.map((file, index) => ({
      filePath: `/uploads/${file.filename}`,
      order: index,
      originalName: file.originalname
    }));

    const metadata = {
      images,
      displayDuration: duration,
      totalDuration: images.length * duration
    };

    // Use first image as the collection's file_path (for thumbnail preview)
    const filePath = images[0].filePath;

    db.prepare(`
      INSERT INTO content (id, type, title, file_path, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, 'collection', title, filePath, JSON.stringify(metadata));

    const content = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
    res.status(201).json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reorder collection images
router.put('/:id/reorder', (req, res) => {
  try {
    const { imageOrder, displayDuration } = req.body;
    const content = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    if (content.type !== 'collection') {
      return res.status(400).json({ error: 'Content is not a collection' });
    }

    const metadata = JSON.parse(content.metadata || '{}');

    // Update order based on imageOrder array
    if (imageOrder && Array.isArray(imageOrder)) {
      metadata.images = imageOrder.map((filePath, index) => {
        const existing = metadata.images.find(img => img.filePath === filePath);
        return {
          ...existing,
          order: index
        };
      });
    }

    // Update displayDuration if provided
    if (displayDuration !== undefined) {
      metadata.displayDuration = parseInt(displayDuration) || 5;
      metadata.totalDuration = metadata.images.length * metadata.displayDuration;
    }

    db.prepare(`
      UPDATE content SET metadata = ? WHERE id = ?
    `).run(JSON.stringify(metadata), req.params.id);

    const updated = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    res.json(updated);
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
    // Get content to check if it's a collection
    const content = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);

    if (content) {
      // If it's a collection, delete all image files
      if (content.type === 'collection' && content.metadata) {
        try {
          const metadata = JSON.parse(content.metadata);
          if (metadata.images && Array.isArray(metadata.images)) {
            for (const img of metadata.images) {
              const filePath = join(uploadsDir, img.filePath.replace('/uploads/', ''));
              if (existsSync(filePath)) {
                unlinkSync(filePath);
              }
            }
          }
        } catch (e) {
          console.error('Error deleting collection files:', e);
        }
      }
      // Delete single file if exists
      else if (content.file_path) {
        const filePath = join(uploadsDir, content.file_path.replace('/uploads/', ''));
        if (existsSync(filePath)) {
          try {
            unlinkSync(filePath);
          } catch (e) {
            console.error('Error deleting file:', e);
          }
        }
      }
    }

    db.prepare('DELETE FROM content WHERE id = ?').run(req.params.id);
    db.prepare('DELETE FROM schedules WHERE content_id = ?').run(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
