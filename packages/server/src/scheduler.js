import db from './database.js';

export function getContentForKiosk(kioskId) {
  const kiosk = db.prepare('SELECT * FROM kiosks WHERE id = ?').get(kioskId);
  if (!kiosk) return [];

  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);
  const dayOfWeek = now.getDay();

  // Get schedules for this kiosk (direct and group assignments)
  let schedules = db.prepare(`
    SELECT s.*, c.*
    FROM schedules s
    JOIN content c ON s.content_id = c.id
    WHERE s.active = 1
    AND (
      (s.target_type = 'kiosk' AND s.target_id = ?)
      OR (s.target_type = 'group' AND s.target_id = ?)
      OR s.target_type = 'all'
    )
  `).all(kioskId, kiosk.group_id || '');

  // Filter by time and day
  schedules = schedules.filter(schedule => {
    // Check time range
    if (schedule.start_time && schedule.end_time) {
      if (currentTime < schedule.start_time || currentTime > schedule.end_time) {
        return false;
      }
    }

    // Check days of week
    if (schedule.days_of_week) {
      const allowedDays = JSON.parse(schedule.days_of_week);
      if (!allowedDays.includes(dayOfWeek)) {
        return false;
      }
    }

    return true;
  });

  // Sort by rotation weight (heavy rotation first)
  const weightOrder = { heavy: 3, normal: 2, light: 1 };
  schedules.sort((a, b) => {
    return (weightOrder[b.rotation_weight] || 2) - (weightOrder[a.rotation_weight] || 2);
  });

  // Build content playlist
  const playlist = schedules.map(schedule => ({
    id: schedule.content_id,
    type: schedule.type,
    title: schedule.title,
    filePath: schedule.file_path,
    url: schedule.url,
    metadata: schedule.metadata ? JSON.parse(schedule.metadata) : {},
    rotation: schedule.rotation_weight,
    duration: getDurationForContent(schedule)
  }));

  return playlist;
}

function getDurationForContent(content) {
  const metadata = content.metadata ? JSON.parse(content.metadata) : {};

  // Default durations by content type (in seconds)
  const defaults = {
    image: 10,
    markdown: 15,
    webpage: 30,
    video: metadata.duration || 60
  };

  return metadata.displayDuration || defaults[content.type] || 10;
}
