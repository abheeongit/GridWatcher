import { useState, memo } from 'react';
import './GlobeControls.css';

function GlobeControls({ onZoomIn, onZoomOut, onReset, onToggleRotation, greenEffectEnabled, onToggleGreenEffect, globeMode, onToggleGlobeMode }) {
  const [isRotating, setIsRotating] = useState(true);

  const handleToggleRotation = () => {
    const result = onToggleRotation?.();
    if (result !== undefined) {
      setIsRotating(result);
    } else {
      setIsRotating(prev => !prev);
    }
  };

  // resetView re-enables auto-rotation internally — keep local state in sync
  const handleReset = () => {
    onReset?.();
    setIsRotating(true);
  };

  return (
    <div className="globe-controls">
      <div className="controls-label">NAV_SYS</div>
      <div className="controls-grid">
        <button className="globe-control-btn" onClick={onZoomIn} title="ZOOM IN">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/>
          </svg>
        </button>
        <button className="globe-control-btn" onClick={onZoomOut} title="ZOOM OUT">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35M8 11h6"/>
          </svg>
        </button>
        <button className="globe-control-btn" onClick={handleReset} title="RESET VIEW">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
            <circle cx="12" cy="12" r="2"/>
          </svg>
        </button>
        <button 
          onClick={handleToggleRotation} 
          title="TOGGLE ROTATION"
          className={`globe-control-btn ${isRotating ? 'active' : ''}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 12a9 9 0 11-6.219-8.56"/>
            <polyline points="21 3 21 9 15 9"/>
          </svg>
        </button>
        <button 
          onClick={onToggleGreenEffect} 
          title="TOGGLE GREEN GLOW EFFECT"
          className={`globe-control-btn ${greenEffectEnabled ? 'active' : ''}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
          </svg>
        </button>
        <button 
          onClick={onToggleGlobeMode} 
          title={globeMode === 'tactical' ? 'SWITCH TO SATELLITE VIEW' : 'SWITCH TO TACTICAL VIEW'}
          className={`globe-control-btn ${globeMode === 'satellite' ? 'active satellite-mode' : ''}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
            <path d="M2 12h20M12 2c2.5 3 4 6.5 4 10s-1.5 7-4 10c-2.5-3-4-6.5-4-10s1.5-7 4-10z"/>
            <path d="M4.5 6h15M4.5 18h15"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

export default memo(GlobeControls);
