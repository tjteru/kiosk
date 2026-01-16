import React, { useState, useEffect } from 'react';
import { api } from '../api';

function CollectionEditModal({ collection, onClose, onSave }) {
  const [metadata, setMetadata] = useState({ images: [], displayDuration: 5 });
  const [saving, setSaving] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);

  useEffect(() => {
    if (collection && collection.metadata) {
      try {
        setMetadata(JSON.parse(collection.metadata));
      } catch (e) {
        console.error('Failed to parse metadata:', e);
      }
    }
  }, [collection]);

  async function handleSave() {
    setSaving(true);
    try {
      const imageOrder = metadata.images
        .sort((a, b) => a.order - b.order)
        .map(img => img.filePath);

      await api.reorderCollectionImages(
        collection.id,
        imageOrder,
        metadata.displayDuration
      );
      onSave();
    } catch (error) {
      console.error('Failed to save collection:', error);
      alert('Failed to save collection: ' + (error.response?.data?.error || error.message));
    } finally {
      setSaving(false);
    }
  }

  function handleDragStart(e, index) {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(e, index) {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newImages = [...metadata.images];
    const draggedItem = newImages[draggedIndex];

    // Remove dragged item and insert at new position
    newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedItem);

    // Update order values
    newImages.forEach((img, i) => {
      img.order = i;
    });

    setMetadata({ ...metadata, images: newImages });
    setDraggedIndex(index);
  }

  function handleDragEnd() {
    setDraggedIndex(null);
  }

  const sortedImages = [...metadata.images].sort((a, b) => a.order - b.order);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal collection-edit-modal" onClick={e => e.stopPropagation()}>
        <h2>Edit Collection: {collection.title}</h2>

        <div className="form-group">
          <label>Duration per Image (seconds)</label>
          <input
            type="number"
            value={metadata.displayDuration || 5}
            onChange={e => setMetadata({
              ...metadata,
              displayDuration: parseInt(e.target.value) || 5
            })}
            min="1"
          />
        </div>

        <div className="form-group">
          <label>Images (drag to reorder)</label>
          <p className="help-text">
            Total duration: {sortedImages.length * (metadata.displayDuration || 5)} seconds
          </p>
        </div>

        <div className="collection-image-list">
          {sortedImages.map((img, index) => (
            <div
              key={img.filePath}
              className={`collection-image-item ${draggedIndex === index ? 'dragging' : ''}`}
              draggable
              onDragStart={e => handleDragStart(e, index)}
              onDragOver={e => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
            >
              <span className="drag-handle">☰</span>
              <img src={img.filePath} alt={img.originalName} />
              <span className="image-name">{img.originalName}</span>
              <span className="image-order">#{index + 1}</span>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CollectionEditModal;
