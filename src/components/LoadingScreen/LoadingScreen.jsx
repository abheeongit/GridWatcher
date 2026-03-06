import { useEffect, useState } from 'react';
import './LoadingScreen.css';

function LoadingScreen({ visible }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!visible) {
      const timer = setTimeout(() => setShow(false), 500);
      return () => clearTimeout(timer);
    } else {
      setShow(true);
    }
  }, [visible]);

  if (!show) return null;

  return (
    <div className={`loading-screen ${!visible ? 'fade-out' : ''}`}>
      <div className="scanline"></div>
      <div className="loading-content">
        <div className="loading-text">INITIALIZING GLOBAL MONITORING SYSTEM...</div>
        <div className="loading-bar-container">
          <div className="loading-bar"></div>
        </div>
        <div className="loading-details"></div>
      </div>
    </div>
  );
}

export default LoadingScreen;
