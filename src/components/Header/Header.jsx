import { useState, useEffect, memo } from 'react';
import { useEvents } from '../../hooks/useEvents';
import './Header.css';

function Header() {
  const { stats, filters, toggleFlights, error } = useEvents();
  const [time, setTime] = useState('');
  const [systemStatus, setSystemStatus] = useState('ONLINE');
  const [netActivity, setNetActivity] = useState(Array(10).fill(20));

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const minutes = String(now.getUTCMinutes()).padStart(2, '0');
      const seconds = String(now.getUTCSeconds()).padStart(2, '0');
      setTime(`${hours}:${minutes}:${seconds}`);
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    
    // Simulate system status checks
    const statusInterval = setInterval(() => {
      const states = ['ONLINE', 'SCANNING', 'UPDATING', 'Secure'];
      setSystemStatus(states[Math.floor(Math.random() * states.length)]);
    }, 4000);

    // Simulate network activity bars
    const netInterval = setInterval(() => {
      setNetActivity(prev => prev.map(() => Math.floor(Math.random() * 80) + 10));
    }, 200);

    return () => {
      clearInterval(interval);
      clearInterval(statusInterval);
      clearInterval(netInterval);
    };
  }, []);

  return (
    <header className="header">
      <div className="header-decoration left"></div>
      <div className="logo">
        <div className="logo-icon">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M2 12h20M12 2v20" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2"/>
            <rect x="8" y="8" width="8" height="8" stroke="currentColor" strokeWidth="1.5"/>
          </svg>
        </div>
        <div className="logo-text-container">
          <span className="logo-text">GRID_WATCHER</span>
          <span className="logo-subtext">GLOBAL SURVEILLANCE SYSTEM</span>
        </div>
        {error && <span className="connection-error blinking" title={error}>! LINK_ERR</span>}
      </div>
      

      <div className="header-systems">
        <div className="net-activity">
          {netActivity.map((height, i) => (
            <div key={i} className="net-bar" style={{ height: `${height}%` }}></div>
          ))}
        </div>
        <div className="system-status">
          <span className="status-dot"></span>
          <span className="status-text">{systemStatus}</span>
        </div>
      </div>

      <div className="header-stats">
        <button  
          className={`stat stat-btn ${filters.flight ? 'active' : ''}`}
          onClick={toggleFlights}
          title="Toggle flight tracking"
        >
          <span className="stat-label">AERIAL</span>
          <span className="stat-value">{stats.flights || 0}</span>
        </button>
        <div className="stat">
          <span className="stat-label">METEO</span>
          <span className="stat-value">{stats.weather || 0}</span>
        </div>
        <div className="stat">
          <span className="stat-label">HAZARD</span>
          <span className="stat-value">{stats.disaster || 0}</span>
        </div>
        <div className="stat conflict-stat">
          <span className="stat-label">HOSTILE</span>
          <span className="stat-value">{stats.conflicts || 0}</span>
        </div>
      </div>
      
      <div className="header-time">
        <span className="time-label">T-ZERO</span>
        <span className="current-time">{time} Z</span>
      </div>
      <div className="header-decoration right"></div>
    </header>
  );
}

export default memo(Header);
