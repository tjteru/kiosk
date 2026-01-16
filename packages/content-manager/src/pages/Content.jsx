import React, { useState, useEffect } from 'react';
import { api } from '../api';
import CollectionEditModal from '../components/CollectionEditModal';
import ContentEditModal from '../components/ContentEditModal';

function Content() {
  const [content, setContent] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);
  const [editingContent, setEditingContent] = useState(null);
  const [uploadForm, setUploadForm] = useState({
    type: 'image',
    title: '',
    file: null,
    files: [],
    url: '',
    metadata: {}
  });

  useEffect(() => {
    loadContent();
  }, []);

  async function loadContent() {
    try {
      const response = await api.getContent();
      setContent(response.data);
    } catch (error) {
      console.error('Failed to load content:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        alert('Cannot connect to the server. Please make sure the kiosk server is running.');
      }
    }
  }

  async function handleUpload(e) {
    e.preventDefault();

    try {
      if (uploadForm.type === 'collection') {
        // Handle collection upload
        if (uploadForm.files.length === 0) {
          alert('Please select at least one image for the collection');
          return;
        }
        const formData = new FormData();
        for (const file of uploadForm.files) {
          formData.append('files', file);
        }
        formData.append('title', uploadForm.title);
        formData.append('displayDuration', uploadForm.metadata.displayDuration || 5);
        await api.uploadCollection(formData);
      } else if (uploadForm.file) {
        const formData = new FormData();
        formData.append('file', uploadForm.file);
        formData.append('type', uploadForm.type);
        formData.append('title', uploadForm.title);
        formData.append('metadata', JSON.stringify(uploadForm.metadata));
        await api.uploadContent(formData);
      } else {
        await api.createContent({
          type: uploadForm.type,
          title: uploadForm.title,
          url: uploadForm.url,
          metadata: uploadForm.metadata
        });
      }

      setShowUploadModal(false);
      setUploadForm({ type: 'image', title: '', file: null, files: [], url: '', metadata: {} });
      loadContent();
    } catch (error) {
      console.error('Failed to upload content:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
      alert(`Failed to upload content: ${errorMessage}\n\nCheck the browser console for more details.`);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this content?')) return;
    try {
      await api.deleteContent(id);
      loadContent();
    } catch (error) {
      console.error('Failed to delete content:', error);
    }
  }

  function getContentPreview(item) {
    if (item.type === 'image' && item.file_path) {
      return <img src={item.file_path} alt={item.title} style={{ width: 100, height: 60, objectFit: 'cover' }} />;
    }
    if (item.type === 'collection' && item.file_path) {
      const metadata = item.metadata ? JSON.parse(item.metadata) : {};
      const imageCount = metadata.images?.length || 0;
      return (
        <div className="collection-preview">
          <img src={item.file_path} alt={item.title} style={{ width: 100, height: 60, objectFit: 'cover' }} />
          <span className="collection-badge">{imageCount}</span>
        </div>
      );
    }
    return <div style={{ width: 100, height: 60, background: '#e9ecef', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{item.type}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Content</h2>
        <p>Manage your content library</p>
      </div>

      <div className="page-actions">
        <button className="primary" onClick={() => setShowUploadModal(true)}>
          Upload Content
        </button>
      </div>

      <div className="card">
        {content.length === 0 ? (
          <div className="empty-state">
            <h3>No content yet</h3>
            <p>Upload your first content item to get started</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {content.map(item => (
                  <tr key={item.id}>
                    <td>{getContentPreview(item)}</td>
                    <td>{item.title}</td>
                    <td>
                      <span style={{ textTransform: 'capitalize' }}>{item.type}</span>
                    </td>
                    <td>{new Date(item.created_at * 1000).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="secondary"
                        onClick={() => setEditingContent(item)}
                        style={{ marginRight: 8 }}
                      >
                        Rename
                      </button>
                      {item.type === 'collection' && (
                        <button
                          className="secondary"
                          onClick={() => setEditingCollection(item)}
                          style={{ marginRight: 8 }}
                        >
                          Edit
                        </button>
                      )}
                      <button
                        className="danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Upload Content</h2>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label>Type</label>
                <select
                  value={uploadForm.type}
                  onChange={e => setUploadForm({...uploadForm, type: e.target.value, file: null, files: []})}
                  required
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                  <option value="collection">Image Collection</option>
                  <option value="markdown">Markdown</option>
                  <option value="webpage">Webpage</option>
                </select>
              </div>

              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={e => setUploadForm({...uploadForm, title: e.target.value})}
                  required
                />
              </div>

              {(uploadForm.type === 'image' || uploadForm.type === 'video' || uploadForm.type === 'markdown') && (
                <div className="form-group">
                  <label>File</label>
                  <input
                    type="file"
                    onChange={e => setUploadForm({...uploadForm, file: e.target.files[0]})}
                    accept={uploadForm.type === 'image' ? 'image/*' : uploadForm.type === 'video' ? 'video/*' : '.md'}
                  />
                </div>
              )}

              {uploadForm.type === 'collection' && (
                <div className="form-group">
                  <label>Images (select multiple)</label>
                  <input
                    type="file"
                    multiple
                    onChange={e => setUploadForm({...uploadForm, files: Array.from(e.target.files)})}
                    accept="image/*"
                  />
                  {uploadForm.files.length > 0 && (
                    <p className="help-text">{uploadForm.files.length} image(s) selected</p>
                  )}
                </div>
              )}

              {uploadForm.type === 'webpage' && (
                <div className="form-group">
                  <label>URL</label>
                  <input
                    type="text"
                    value={uploadForm.url}
                    onChange={e => setUploadForm({...uploadForm, url: e.target.value})}
                    placeholder="https://example.com"
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>{uploadForm.type === 'collection' ? 'Duration per Image (seconds)' : 'Display Duration (seconds)'}</label>
                <input
                  type="number"
                  value={uploadForm.metadata.displayDuration || ''}
                  onChange={e => setUploadForm({
                    ...uploadForm,
                    metadata: {...uploadForm.metadata, displayDuration: parseInt(e.target.value)}
                  })}
                  placeholder={uploadForm.type === 'collection' ? 'Default: 5' : 'Default: 10'}
                  min="1"
                />
              </div>

              {uploadForm.type === 'video' && (
                <>
                  <div className="form-group">
                    <label>Start Time (seconds)</label>
                    <input
                      type="number"
                      value={uploadForm.metadata.startTime || ''}
                      onChange={e => setUploadForm({
                        ...uploadForm,
                        metadata: {...uploadForm.metadata, startTime: parseInt(e.target.value)}
                      })}
                      placeholder="0"
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>End Time (seconds)</label>
                    <input
                      type="number"
                      value={uploadForm.metadata.endTime || ''}
                      onChange={e => setUploadForm({
                        ...uploadForm,
                        metadata: {...uploadForm.metadata, endTime: parseInt(e.target.value)}
                      })}
                      placeholder="Full video"
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={uploadForm.metadata.muted || false}
                        onChange={e => setUploadForm({
                          ...uploadForm,
                          metadata: {...uploadForm.metadata, muted: e.target.checked}
                        })}
                      />
                      {' '}Mute Audio
                    </label>
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button type="button" className="secondary" onClick={() => setShowUploadModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary">
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingCollection && (
        <CollectionEditModal
          collection={editingCollection}
          onClose={() => setEditingCollection(null)}
          onSave={() => {
            setEditingCollection(null);
            loadContent();
          }}
        />
      )}

      {editingContent && (
        <ContentEditModal
          content={editingContent}
          onClose={() => setEditingContent(null)}
          onSave={() => {
            setEditingContent(null);
            loadContent();
          }}
        />
      )}
    </div>
  );
}

export default Content;
