import React, { useState, useEffect } from 'react';
import { api } from '../api';

function Dashboard() {
  const [stats, setStats] = useState({
    totalKiosks: 0,
    onlineKiosks: 0,
    totalContent: 0,
    activeSchedules: 0
  });

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 5000);
    return () => clearInterval(interval);
  }, []);

  async function loadStats() {
    try {
      const [kiosks, content, schedules] = await Promise.all([
        api.getKiosks(),
        api.getContent(),
        api.getSchedules()
      ]);

      setStats({
        totalKiosks: kiosks.data.length,
        onlineKiosks: kiosks.data.filter(k => k.status === 'online').length,
        totalContent: content.data.length,
        activeSchedules: schedules.data.filter(s => s.active).length
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of your kiosk system</p>
      </div>

      <div className="grid grid-2">
        <div className="stat-card">
          <h3>Total Kiosks</h3>
          <div className="value">{stats.totalKiosks}</div>
        </div>

        <div className="stat-card">
          <h3>Online Kiosks</h3>
          <div className="value">{stats.onlineKiosks}</div>
        </div>

        <div className="stat-card">
          <h3>Content Items</h3>
          <div className="value">{stats.totalContent}</div>
        </div>

        <div className="stat-card">
          <h3>Active Schedules</h3>
          <div className="value">{stats.activeSchedules}</div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
