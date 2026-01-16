import axios from 'axios';

const API_BASE = '/api';

export const api = {
  // Kiosks
  getKiosks: () => axios.get(`${API_BASE}/kiosks`),
  getKiosk: (id) => axios.get(`${API_BASE}/kiosks/${id}`),
  updateKiosk: (id, data) => axios.put(`${API_BASE}/kiosks/${id}`, data),
  deleteKiosk: (id) => axios.delete(`${API_BASE}/kiosks/${id}`),

  // Kiosk Groups
  getGroups: () => axios.get(`${API_BASE}/kiosks/groups/all`),
  createGroup: (data) => axios.post(`${API_BASE}/kiosks/groups`, data),

  // Content
  getContent: () => axios.get(`${API_BASE}/content`),
  getContentItem: (id) => axios.get(`${API_BASE}/content/${id}`),
  uploadContent: (formData) => axios.post(`${API_BASE}/content/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  uploadCollection: (formData) => axios.post(`${API_BASE}/content/upload-collection`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  reorderCollectionImages: (id, imageOrder, displayDuration) =>
    axios.put(`${API_BASE}/content/${id}/reorder`, { imageOrder, displayDuration }),
  createContent: (data) => axios.post(`${API_BASE}/content`, data),
  updateContent: (id, data) => axios.put(`${API_BASE}/content/${id}`, data),
  deleteContent: (id) => axios.delete(`${API_BASE}/content/${id}`),

  // Schedules
  getSchedules: () => axios.get(`${API_BASE}/schedules`),
  createSchedule: (data) => axios.post(`${API_BASE}/schedules`, data),
  updateSchedule: (id, data) => axios.put(`${API_BASE}/schedules/${id}`, data),
  deleteSchedule: (id) => axios.delete(`${API_BASE}/schedules/${id}`),

  // Health
  getHealth: () => axios.get(`${API_BASE}/health`)
};
