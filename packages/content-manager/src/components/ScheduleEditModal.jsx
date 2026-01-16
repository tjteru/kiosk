import React, { useState, useEffect } from 'react';
import { api } from '../api';

function ScheduleEditModal({ schedule, content, onClose, onSave }) {
  const [formData, setFormData] = useState({
    content_id: '',
    rotation_weight: 'normal',
    start_time: '',
    end_time: '',
    days_of_week: []
  });
  const [saving, setSaving] = useState(false);

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  useEffect(() => {
    if (schedule) {
      // Parse days_of_week if it's a string
      let days = [];
      if (schedule.days_of_week) {
        if (typeof schedule.days_of_week === 'string') {
          try {
            days = JSON.parse(schedule.days_of_week);
          } catch (e) {
            days = [];
          }
        } else if (Array.isArray(schedule.days_of_week)) {
          days = schedule.days_of_week;
        }
      }

      setFormData({
        content_id: schedule.content_id || '',
        rotation_weight: schedule.rotation_weight || 'normal',
        start_time: schedule.start_time || '',
        end_time: schedule.end_time || '',
        days_of_week: days
      });
    }
  }, [schedule]);

  function handleDayToggle(day) {
    const days = [...(formData.days_of_week || [])];
    const index = days.indexOf(day);
    if (index > -1) {
      days.splice(index, 1);
    } else {
      days.push(day);
    }
    setFormData({ ...formData, days_of_week: days });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const updateData = {
        content_id: formData.content_id,
        rotation_weight: formData.rotation_weight,
        start_time: formData.start_time || null,
        end_time: formData.end_time || null,
        days_of_week: formData.days_of_week?.length > 0 ? formData.days_of_week : null
      };
      await api.updateSchedule(schedule.id, updateData);
      onSave();
    } catch (error) {
      console.error('Failed to update schedule:', error);
      alert('Failed to update schedule: ' + (error.response?.data?.error || error.message));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Edit Schedule</h2>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Content</label>
            <select
              value={formData.content_id}
              onChange={e => setFormData({ ...formData, content_id: e.target.value })}
              required
            >
              <option value="">Select content...</option>
              {content.map(item => (
                <option key={item.id} value={item.id}>{item.title}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Rotation Weight</label>
            <select
              value={formData.rotation_weight}
              onChange={e => setFormData({ ...formData, rotation_weight: e.target.value })}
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
              value={formData.start_time}
              onChange={e => setFormData({ ...formData, start_time: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>End Time (optional)</label>
            <input
              type="time"
              value={formData.end_time}
              onChange={e => setFormData({ ...formData, end_time: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Days of Week (optional)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {dayNames.map((day, index) => (
                <label key={index} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.days_of_week?.includes(index) || false}
                    onChange={() => handleDayToggle(index)}
                    style={{ marginRight: '4px' }}
                  />
                  {day}
                </label>
              ))}
            </div>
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

export default ScheduleEditModal;
