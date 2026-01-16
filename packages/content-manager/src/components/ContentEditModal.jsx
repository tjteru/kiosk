import React, { useState } from 'react';
import { api } from '../api';

function ContentEditModal({ content, onClose, onSave }) {
  const [title, setTitle] = useState(content.title || '');
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    if (!title.trim()) {
      alert('Title is required');
      return;
    }

    setSaving(true);
    try {
      await api.updateContent(content.id, { title: title.trim() });
      onSave();
    } catch (error) {
      console.error('Failed to update content:', error);
      alert('Failed to update content: ' + (error.response?.data?.error || error.message));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Rename Content</h2>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ContentEditModal;
