import { memo } from 'react';
import { EVENT_CATEGORIES } from '../../config/api';
import './Tooltip.css';

function Tooltip({ event, x, y }) {
  if (!event) return null;

  const category = EVENT_CATEGORIES[event.category];
  const isFlight = event.category === 'flight';
  
  // Calculate position to keep tooltip in viewport
  const padding = 15;
  let left = x + padding;
  let top = y + padding;

  // Approximate tooltip size
  const tooltipWidth = 220;
  const tooltipHeight = 80;

  if (left + tooltipWidth > window.innerWidth) {
    left = x - tooltipWidth - padding;
  }
  if (top + tooltipHeight > window.innerHeight) {
    top = y - tooltipHeight - padding;
  }

  return (
    <div 
      className={`tooltip ${event.category === 'conflict' ? 'conflict' : ''}`}
      style={{ left: `${left}px`, top: `${top}px` }}
    >
      <div className="target-line"></div>
      <h4>{event.title}</h4>
      <div className="tooltip-row">
        <span className="tooltip-label">TYPE</span>
        <span className="tooltip-value tooltip-category" style={{ color: category?.cssColor, borderColor: category?.cssColor }}>
          {category?.name || event.category}
        </span>
      </div>
      {isFlight && event.data && (
        <div className="tooltip-row">
          <span className="tooltip-label">ALT/SPD</span>
          <span className="tooltip-value">
            {event.data.Altitude} / {event.data.Speed}
          </span>
        </div>
      )}
      {!isFlight && event.location && (
        <div className="tooltip-row">
          <span className="tooltip-label">LOC</span>
          <span className="tooltip-value">{event.location}</span>
        </div>
      )}
      <div className="tooltip-row">
        <span className="tooltip-label">COORDS</span>
        <span className="tooltip-value">
          {event.lat?.toFixed(2)} / {event.lng?.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

export default memo(Tooltip);
