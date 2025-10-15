import React, { useState, useEffect } from 'react';
import { api } from '../api';

function Kiosks() {
  const [kiosks, setKiosks] = useState([]);
  const [groups, setGroups] = useState([]);
  const [editingKiosk, setEditingKiosk] = useState(null);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '' });

  useEffect(() => {
    loadKiosks();
    loadGroups();
    const interval = setInterval(loadKiosks, 5000);
    return () => clearInterval(interval);
  }, []);

  async function loadKiosks() {
    try {
      const response = await api.getKiosks();
      setKiosks(response.data);
    } catch (error) {
      console.error('Failed to load kiosks:', error);
    }
  }

  async function loadGroups() {
    try {
      const response = await api.getGroups();
      setGroups(response.data);
    } catch (error) {
      console.error('Failed to load groups:', error);
    }
  }

  async function handleUpdateKiosk(e) {
    e.preventDefault();
    try {
      await api.updateKiosk(editingKiosk.id, editingKiosk);
      setEditingKiosk(null);
      loadKiosks();
    } catch (error) {
      console.error('Failed to update kiosk:', error);
    }
  }

  async function handleDeleteKiosk(id) {
    if (!confirm('Are you sure you want to delete this kiosk?')) return;
    try {
      await api.deleteKiosk(id);
      loadKiosks();
    } catch (error) {
      console.error('Failed to delete kiosk:', error);
    }
  }

  async function handleCreateGroup(e) {
    e.preventDefault();
    try {
      await api.createGroup(newGroup);
      setNewGroup({ name: '', description: '' });
      setShowGroupModal(false);
      loadGroups();
    } catch (error) {
      console.error('Failed to create group:', error);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Kiosks</h2>
        <p>Manage your display kiosks and groups</p>
      </div>

      <div className="page-actions">
        <button className="primary" onClick={() => setShowGroupModal(true)}>
          Create Group
        </button>
      </div>

      <div className="card">
        {kiosks.length === 0 ? (
          <div className="empty-state">
            <h3>No kiosks connected</h3>
            <p>Start a display kiosk to see it here</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>ID</th>
                  <th>Status</th>
                  <th>Group</th>
                  <th>Last Seen</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {kiosks.map(kiosk => (
                  <tr key={kiosk.id}>
                    <td>{kiosk.name}</td>
                    <td>{kiosk.id.slice(0, 8)}</td>
                    <td>
                      <span className={`status-badge ${kiosk.status}`}>
                        {kiosk.status}
                      </span>
                    </td>
                    <td>
                      {kiosk.group_id ?
                        groups.find(g => g.id === kiosk.group_id)?.name || 'Unknown' :
                        'None'}
                    </td>
                    <td>{new Date(kiosk.last_seen).toLocaleString()}</td>
                    <td>
                      <button
                        className="secondary"
                        onClick={() => setEditingKiosk(kiosk)}
                        style={{ marginRight: '8px' }}
                      >
                        Edit
                      </button>
                      <button
                        className="danger"
                        onClick={() => handleDeleteKiosk(kiosk.id)}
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

      {editingKiosk && (
        <div className="modal-overlay" onClick={() => setEditingKiosk(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Edit Kiosk</h2>
            <form onSubmit={handleUpdateKiosk}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={editingKiosk.name}
                  onChange={e => setEditingKiosk({...editingKiosk, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={editingKiosk.description || ''}
                  onChange={e => setEditingKiosk({...editingKiosk, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="form-group">
                <label>Group</label>
                <select
                  value={editingKiosk.group_id || ''}
                  onChange={e => setEditingKiosk({...editingKiosk, group_id: e.target.value || null})}
                >
                  <option value="">No Group</option>
                  {groups.map(group => (
                    <option key={group.id} value={group.id}>{group.name}</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary" onClick={() => setEditingKiosk(null)}>
                  Cancel
                </button>
                <button type="submit" className="primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showGroupModal && (
        <div className="modal-overlay" onClick={() => setShowGroupModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Create Group</h2>
            <form onSubmit={handleCreateGroup}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={e => setNewGroup({...newGroup, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newGroup.description}
                  onChange={e => setNewGroup({...newGroup, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary" onClick={() => setShowGroupModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Kiosks;
