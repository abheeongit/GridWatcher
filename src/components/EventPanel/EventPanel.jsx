import { useState, useEffect, memo } from 'react';
import { useEvents, formatTimestamp } from '../../hooks/useEvents';
import { EVENT_CATEGORIES } from '../../config/api';
import './EventPanel.css';

function EventPanel({ onFocus, onTrackFlight, onSatTrack }) {
  const { selectedEvent, clearSelectedEvent } = useEvents();
  const [isTracking, setIsTracking] = useState(false);
  const [isSatTracking, setIsSatTracking] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  // Reset tracking state whenever the selected event changes
  useEffect(() => {
    setIsTracking(false);
    setIsSatTracking(false);
    setCopiedCoords(false);
  }, [selectedEvent?.id]);

  if (!selectedEvent) return null;

  const category = EVENT_CATEGORIES[selectedEvent.category];
  const isFlight = selectedEvent.category === 'flight';
  const isConflict = selectedEvent.category === 'conflict';

  const handleTrackFlight = () => {
    const result = onTrackFlight?.(selectedEvent);
    setIsTracking(result);
  };

  const handleSatTrack = () => {
    const result = onSatTrack?.(selectedEvent);
    setIsSatTracking(result);
  };

  const handleFocus = () => {
    onFocus?.(selectedEvent);
  };

  const handleCopyCoords = () => {
    const coords = `${selectedEvent.lat?.toFixed(6)}, ${selectedEvent.lng?.toFixed(6)}`;
    navigator.clipboard.writeText(coords).then(() => {
      setCopiedCoords(true);
      setTimeout(() => setCopiedCoords(false), 1500);
    }).catch(() => {});
  };

  const handleClose = () => {
    // Stop any active tracking before closing so Globe and App state stay in sync
    if (isSatTracking) onSatTrack?.(selectedEvent);
    if (isTracking) onTrackFlight?.(selectedEvent);
    setIsTracking(false);
    setIsSatTracking(false);
    setCopiedCoords(false);
    clearSelectedEvent();
  };

  return (
    <aside className={`event-panel ${isConflict ? 'conflict-panel' : ''} ${isSatTracking ? 'sat-active' : ''}`}>
      <button className="close-panel" onClick={handleClose} aria-label="Close panel">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
      
      <div className="event-header">
        <span className="event-category">
          {category?.name || selectedEvent.category}
        </span>
        <h2 className="event-title">{selectedEvent.title}</h2>
      </div>
      
      <div className="event-content">
        <div className="event-meta">
          <div className="meta-item">
            <span className="meta-label">SECTOR</span>
            <span className="meta-value">{selectedEvent.location || 'UNKNOWN SECTOR'}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">COORDINATES</span>
            <span className="meta-value coord-value" onClick={handleCopyCoords} title="Click to copy">
              {selectedEvent.lat != null
                ? `${Math.abs(selectedEvent.lat).toFixed(4)} ${selectedEvent.lat >= 0 ? 'N' : 'S'}`
                : 'N/A'}
              {' / '}
              {selectedEvent.lng != null
                ? `${Math.abs(selectedEvent.lng).toFixed(4)} ${selectedEvent.lng >= 0 ? 'E' : 'W'}`
                : 'N/A'}
              {copiedCoords && <span className="copied-badge">COPIED</span>}
            </span>
          </div>
          {selectedEvent.timestamp && (
            <div className="meta-item">
              <span className="meta-label">TIMESTAMP</span>
              <span className="meta-value">{formatTimestamp(selectedEvent.timestamp)}</span>
            </div>
          )}
          {selectedEvent.severity && (
            <div className="meta-item">
              <span className="meta-label">THREAT LEVEL</span>
              <span className="severity-badge" data-severity={selectedEvent.severity}>
                LEVEL {selectedEvent.severity}
              </span>
            </div>
          )}
        </div>
        
        {selectedEvent.description && (
          <div className="event-description">
            <h4>INTELLIGENCE BRIEF</h4>
            <p>{selectedEvent.description}</p>
          </div>
        )}
        
        {selectedEvent.data && (
          <div className="event-data">
            {Object.entries(selectedEvent.data).map(([key, value]) => (
              <div key={key} className="event-data-row">
                <span className="meta-label">{key.toUpperCase()}</span>
                <span className="meta-value">{value}</span>
              </div>
            ))}
          </div>
        )}

        {isConflict && (
          <div className="conflict-warning">
            ⚠ ACTIVE CONFLICT ZONE DETECTED - PROCEED WITH CAUTION
          </div>
        )}
      </div>
      
      <div className="event-actions">
        <button 
          className="btn-focus"
          onClick={handleFocus}
          title="Focus camera on this event"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="btn-icon">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
          </svg>
          FOCUS
        </button>
        {isFlight && (
          <button 
            className={`btn-track ${isTracking ? 'active' : ''}`} 
            onClick={handleTrackFlight}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="btn-icon">
              <path d="M12 2L12 6M12 18L12 22M2 12L6 12M18 12L22 12"/>
              <circle cx="12" cy="12" r="4"/>
            </svg>
            {isTracking ? 'TRACKING ACTIVE' : 'TRACK FLIGHT PATH'}
          </button>
        )}
        <button 
          className={`btn-primary ${isSatTracking ? 'sat-active-btn' : ''}`}
          onClick={handleSatTrack}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="btn-icon">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>
            <path d="M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
          </svg>
          {isSatTracking ? '■ DISENGAGE SAT LOCK' : 'INITIATE SAT TRACKING'}
        </button>
      </div>
    </aside>
  );
}

export default memo(EventPanel);
