import React, { useState, useEffect } from 'react';
import { api } from '../api';
import ScheduleEditModal from '../components/ScheduleEditModal';

function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [content, setContent] = useState([]);
  const [kiosks, setKiosks] = useState([]);
  const [groups, setGroups] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [newSchedule, setNewSchedule] = useState({
    content_id: '',
    target_type: 'all',
    target_id: '',
    rotation_weight: 'normal',
    start_time: '',
    end_time: '',
    days_of_week: []
  });

  useEffect(() => {
    loadSchedules();
    loadContent();
    loadKiosks();
    loadGroups();
  }, []);

  async function loadSchedules() {
    try {
      const response = await api.getSchedules();
      setSchedules(response.data);
    } catch (error) {
      console.error('Failed to load schedules:', error);
    }
  }

  async function loadContent() {
    try {
      const response = await api.getContent();
      setContent(response.data);
    } catch (error) {
      console.error('Failed to load content:', error);
    }
  }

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

  async function handleCreate(e) {
    e.preventDefault();
    try {
      const scheduleData = {
        ...newSchedule,
        days_of_week: newSchedule.days_of_week.length > 0 ? newSchedule.days_of_week : null
      };
      await api.createSchedule(scheduleData);
      setShowCreateModal(false);
      setNewSchedule({
        content_id: '',
        target_type: 'all',
        target_id: '',
        rotation_weight: 'normal',
        start_time: '',
        end_time: '',
        days_of_week: []
      });
      loadSchedules();
    } catch (error) {
      console.error('Failed to create schedule:', error);
      alert('Failed to create schedule');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this schedule?')) return;
    try {
      await api.deleteSchedule(id);
      loadSchedules();
    } catch (error) {
      console.error('Failed to delete schedule:', error);
    }
  }

  async function handleToggleActive(schedule) {
    try {
      await api.updateSchedule(schedule.id, { active: schedule.active ? 0 : 1 });
      loadSchedules();
    } catch (error) {
      console.error('Failed to toggle schedule:', error);
      alert('Failed to update schedule');
    }
  }

  function getTargetDisplay(schedule) {
    if (schedule.target_type === 'all') return 'All Kiosks';
    if (schedule.target_type === 'kiosk') {
      const kiosk = kiosks.find(k => k.id === schedule.target_id);
      return kiosk ? kiosk.name : 'Unknown Kiosk';
    }
    if (schedule.target_type === 'group') {
      const group = groups.find(g => g.id === schedule.target_id);
      return group ? `Group: ${group.name}` : 'Unknown Group';
    }
    return 'Unknown';
  }

  function handleDayToggle(day) {
    const days = [...newSchedule.days_of_week];
    const index = days.indexOf(day);
    if (index > -1) {
      days.splice(index, 1);
    } else {
      days.push(day);
    }
    setNewSchedule({...newSchedule, days_of_week: days});
  }

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div>
      <div className="page-header">
        <h2>Schedules</h2>
        <p>Assign content to kiosks with scheduling options</p>
      </div>

      <div className="page-actions">
        <button className="primary" onClick={() => setShowCreateModal(true)}>
          Create Schedule
        </button>
      </div>

      <div className="card">
        {schedules.length === 0 ? (
          <div className="empty-state">
            <h3>No schedules yet</h3>
            <p>Create a schedule to assign content to your kiosks</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Content</th>
                  <th>Target</th>
                  <th>Rotation</th>
                  <th>Time Range</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map(schedule => (
                  <tr key={schedule.id}>
                    <td>{schedule.content_title || schedule.content_id}</td>
                    <td>{getTargetDisplay(schedule)}</td>
                    <td style={{ textTransform: 'capitalize' }}>{schedule.rotation_weight}</td>
                    <td>
                      {schedule.start_time && schedule.end_time ?
                        `${schedule.start_time} - ${schedule.end_time}` :
                        'All day'}
                    </td>
                    <td>
                      <span className={`status-badge ${schedule.active ? 'online' : 'offline'}`}>
                        {schedule.active ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="secondary"
                        onClick={() => setEditingSchedule(schedule)}
                        style={{ marginRight: 8 }}
                      >
                        Edit
                      </button>
                      <button
                        className={schedule.active ? 'warning' : 'success'}
                        onClick={() => handleToggleActive(schedule)}
                        style={{ marginRight: 8 }}
                      >
                        {schedule.active ? 'Pause' : 'Resume'}
                      </button>
                      <button
                        className="danger"
                        onClick={() => handleDelete(schedule.id)}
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

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Create Schedule</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Content</label>
                <select
                  value={newSchedule.content_id}
                  onChange={e => setNewSchedule({...newSchedule, content_id: e.target.value})}
                  required
                >
                  <option value="">Select content...</option>
                  {content.map(item => (
                    <option key={item.id} value={item.id}>{item.title}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Target</label>
                <select
                  value={newSchedule.target_type}
                  onChange={e => setNewSchedule({...newSchedule, target_type: e.target.value, target_id: ''})}
                  required
                >
                  <option value="all">All Kiosks</option>
                  <option value="group">Kiosk Group</option>
                  <option value="kiosk">Single Kiosk</option>
                </select>
              </div>

              {newSchedule.target_type === 'kiosk' && (
                <div className="form-group">
                  <label>Select Kiosk</label>
                  <select
                    value={newSchedule.target_id}
                    onChange={e => setNewSchedule({...newSchedule, target_id: e.target.value})}
                    required
                  >
                    <option value="">Select kiosk...</option>
                    {kiosks.map(kiosk => (
                      <option key={kiosk.id} value={kiosk.id}>{kiosk.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {newSchedule.target_type === 'group' && (
                <div className="form-group">
                  <label>Select Group</label>
                  <select
                    value={newSchedule.target_id}
                    onChange={e => setNewSchedule({...newSchedule, target_id: e.target.value})}
                    required
                  >
                    <option value="">Select group...</option>
                    {groups.map(group => (
                      <option key={group.id} value={group.id}>{group.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label>Rotation Weight</label>
                <select
                  value={newSchedule.rotation_weight}
                  onChange={e => setNewSchedule({...newSchedule, rotation_weight: e.target.value})}
                >
                  <option value="light">Light (Less frequent)</option>
                  <option value="normal">Normal</option>
                  <option value="heavy">Heavy (More frequent)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Start Time (optional)</label>
                <input
                  type="time"
                  value={newSchedule.start_time}
                  onChange={e => setNewSchedule({...newSchedule, start_time: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>End Time (optional)</label>
                <input
                  type="time"
                  value={newSchedule.end_time}
                  onChange={e => setNewSchedule({...newSchedule, end_time: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Days of Week (optional)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {dayNames.map((day, index) => (
                    <label key={index} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newSchedule.days_of_week.includes(index)}
                        onChange={() => handleDayToggle(index)}
                        style={{ marginRight: '4px' }}
                      />
                      {day}
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="secondary" onClick={() => setShowCreateModal(false)}>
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

      {editingSchedule && (
        <ScheduleEditModal
          schedule={editingSchedule}
          content={content}
          onClose={() => setEditingSchedule(null)}
          onSave={() => {
            setEditingSchedule(null);
            loadSchedules();
          }}
        />
      )}
    </div>
  );
}

export default Schedules;
