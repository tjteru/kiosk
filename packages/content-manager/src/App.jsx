import React, { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Content from './pages/Content';
import Kiosks from './pages/Kiosks';
import Schedules from './pages/Schedules';
import './App.css';

function App() {
  const location = useLocation();

  return (
    <div className="app">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h1>Kiosk Manager</h1>
        </div>
        <ul className="nav-links">
          <li>
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/kiosks" className={location.pathname === '/kiosks' ? 'active' : ''}>
              Kiosks
            </Link>
          </li>
          <li>
            <Link to="/content" className={location.pathname === '/content' ? 'active' : ''}>
              Content
            </Link>
          </li>
          <li>
            <Link to="/schedules" className={location.pathname === '/schedules' ? 'active' : ''}>
              Schedules
            </Link>
          </li>
        </ul>
      </nav>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/kiosks" element={<Kiosks />} />
          <Route path="/content" element={<Content />} />
          <Route path="/schedules" element={<Schedules />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
