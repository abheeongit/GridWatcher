import { useEffect, useState, useRef, memo } from 'react';
import './LoadingScreen.css';

const LOADING_STEPS = [
  "INITIALIZING KERNEL...",
  "LOADING GEOSPATIAL ASSETS...",
  "CONNECTING TO SATELLITE NETWORK...",
  "DECRYPTING SECURE FEEDS...",
  "CALIBRATING EVENT SENSORS...",
  "OPTIMIZING VISUALIZATION ENGINE...", 
  "ESTABLISHING SECURE CONNECTION...",
  "SYNCING GLOBAL CLOCK...",
  "FETCHING VECTOR LAYERS...",
];

function LoadingScreen({ visible }) {
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [logs, setLogs] = useState([]);
  
  // Ref to hold intervals/timeouts so we can clear them easily
  const timers = useRef([]);
  const logKeyRef = useRef(0);

  useEffect(() => {
    if (!visible) {
      // Fast forward to 100% and hide
      setProgress(100);
      setLogs(prev => [...prev, { id: logKeyRef.current++, text: 'SYSTEM ONLINE.' }]);
      
      const timer = setTimeout(() => setShow(false), 800);
      timers.current.push(timer);
      
      return () => {
        timers.current.forEach(t => clearTimeout(t));
        timers.current = [];
      };
    } else {
      setShow(true);
      setProgress(0);
      setLogs([{ id: logKeyRef.current++, text: '> BOOT SEQUENCE INITIATED...' }]);
      setCurrentStep(0);
    }
  }, [visible]);

  // Simulation effect
  useEffect(() => {
    if (!show || !visible) return;

    // Progress bar simulation
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev; // Stall at 90% until visible becomes false
        // Random increment
        return Math.min(prev + Math.random() * 3, 90);
      });
    }, 200);
    
    // Log simulation
    const logInterval = setInterval(() => {
        const randomHex = Math.random().toString(16).slice(2, 10).toUpperCase();
        setLogs(prev => {
            const newLogs = [...prev, { id: logKeyRef.current++, text: `> CHECKING MEM_BLOCK: 0x${randomHex} ... OK` }];
            if (newLogs.length > 5) return newLogs.slice(newLogs.length - 5);
            return newLogs;
        });
    }, 300);

    // Step simulation
    const stepInterval = setInterval(() => {
        setCurrentStep(prev => (prev + 1) % LOADING_STEPS.length);
    }, 1500);

    return () => {
      clearInterval(interval);
      clearInterval(logInterval);
      clearInterval(stepInterval);
    };
  }, [show, visible]);

  if (!show) return null;

  return (
    <div className={`loading-screen ${!visible ? 'fade-out' : ''}`}>
      <div className="grid-overlay"></div>
      <div className="scanline"></div>
      <div className="loading-content">
        <div className="system-status">
            <span className="blink">System Status:</span> {visible ? 'BOOTING' : 'ONLINE'}
        </div>
        
        <div className="loading-logo">
            <div className="grid-logo">
                <div className="grid-box"></div>
                <div className="grid-box"></div>
                <div className="grid-box"></div>
                <div className="grid-box"></div>
            </div>
            <h1>GRID WATCHER</h1>
            <div className="version">v2.4.1 [SECURE UPLINK]</div>
        </div>

        <div className="loading-text">
            {visible ? LOADING_STEPS[currentStep] : "SYSTEM READY"}
        </div>
        
        <div className="loading-bar-container">
          <div className="loading-bar" style={{ width: `${progress}%` }}></div>
          <div className="loading-percentage">{Math.floor(progress)}%</div>
        </div>
        
        <div className="terminal-logs">
            {logs.map(log => (
                <div key={log.id} className="log-line">{log.text}</div>
            ))}
            <div className="cursor-block"></div>
        </div>
      </div>
    </div>
  );
}

export default memo(LoadingScreen);
