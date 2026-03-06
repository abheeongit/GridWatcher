import { memo } from 'react';
import { useEvents, getRelativeTime } from '../../hooks/useEvents';
import { EVENT_CATEGORIES } from '../../config/api';
import './EventList.css';

function EventList({ onEventClick }) {
  const { filteredEvents, selectEvent } = useEvents();

  // Sort by timestamp and take recent 15 (excluding flights for cleaner list)
  const recentEvents = [...filteredEvents]
    .filter(e => e.category !== 'flight')
    .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
    .slice(0, 15);

  const handleClick = (event) => {
    selectEvent(event);
    onEventClick?.(event);
  };

  return (
    <div className="event-list-panel">
      <div className="event-list-header">
        <h3>LATEST_INTEL</h3>
        <span className="event-list-count">{filteredEvents.length} SIGS</span>
      </div>
      <div className="event-list-content">
        {recentEvents.map(event => {
          const isDanger = event.severity >= 5 || event.category === 'conflict';
          const isWarning = event.severity >= 3 && event.severity < 5;
          const indicatorClass = isDanger ? 'danger' : (isWarning ? 'warning' : '');
          
          return (
            <div 
              key={event.id} 
              className={`event-list-item ${event.category === 'conflict' ? 'conflict' : ''}`}
              onClick={() => handleClick(event)}
            >
              <span className={`indicator ${indicatorClass}`} />
              <div className="event-info">
                <div className="event-title">{event.title}</div>
                <div className="event-meta">
                  {event.timestamp ? getRelativeTime(event.timestamp).toUpperCase() : event.location?.toUpperCase()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default memo(EventList);
