import { useRef, useState, useCallback } from 'react';
import { EventsProvider, useEvents } from './hooks/useEvents';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import Globe from './components/Globe/Globe';
import Header from './components/Header/Header';
import FiltersPanel from './components/FiltersPanel/FiltersPanel';
import EventPanel from './components/EventPanel/EventPanel';
import EventList from './components/EventList/EventList';
import GlobeControls from './components/GlobeControls/GlobeControls';
import Tooltip from './components/Tooltip/Tooltip';
import LoadingScreen from './components/LoadingScreen/LoadingScreen';
import CountryPanel from './components/CountryPanel/CountryPanel';
import './App.css';

function AppContent() {
  const globeRef = useRef(null);
  const { loading, filteredEvents, selectEvent } = useEvents();
  const [tooltipData, setTooltipData] = useState(null);
  const [countryTooltip, setCountryTooltip] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [satTrackActive, setSatTrackActive] = useState(false);
  const [greenGlobeEffect, setGreenGlobeEffect] = useState(true);
  const [globeMode, setGlobeMode] = useState('tactical'); // 'tactical' or 'satellite'

  const handleMarkerClick = useCallback((event) => {
    selectEvent(event);
  }, [selectEvent]);

  const handleMarkerHover = useCallback((event, x, y) => {
    if (event) {
      setTooltipData({ event, x, y });
      setCountryTooltip(null);
    } else {
      setTooltipData(null);
    }
  }, []);

  const handleCountryHover = useCallback((countryName, x, y) => {
    if (countryName) {
      setCountryTooltip({ name: countryName, x, y });
    } else {
      setCountryTooltip(null);
    }
  }, []);

  const handleCountryClick = useCallback((countryName) => {
    setSelectedCountry(countryName);
  }, []);

  const handleCloseCountryPanel = useCallback(() => {
    setSelectedCountry(null);
  }, []);

  const handleFocusEvent = useCallback((event) => {
    globeRef.current?.focusOnEvent(event.id, event.lat, event.lng);
  }, []);

  const handleTrackFlight = useCallback((event) => {
    if (event.category === 'flight') {
      // trackFlight now internally focuses on the marker's live position
      const result = globeRef.current?.trackFlight(event.id);
      return result;
    }
    return false;
  }, []);

  const handleSatTrack = useCallback((event) => {
    const result = globeRef.current?.satTrack(event);
    setSatTrackActive(result);
    return result;
  }, []);

  const handleEventClick = useCallback((event) => {
    globeRef.current?.focusOnEvent(event.id, event.lat, event.lng);
  }, []);

  return (
    <div className="app">
      <div className="grid-bg"></div>
      <LoadingScreen visible={loading} />
      
      {satTrackActive && (
        <div className="sat-overlay">
          <div className="sat-crosshair">
            <div className="crosshair-h"></div>
            <div className="crosshair-v"></div>
            <div className="crosshair-circle"></div>
            <div className="crosshair-circle inner"></div>
          </div>
          <div className="sat-hud-top">◉ SATELLITE TRACKING ENGAGED</div>
          <div className="sat-hud-bottom">LIVE FEED — ORBITAL LOCK</div>
          <div className="sat-corner tl"></div>
          <div className="sat-corner tr"></div>
          <div className="sat-corner bl"></div>
          <div className="sat-corner br"></div>
        </div>
      )}
      
      <Globe 
        ref={globeRef}
        events={filteredEvents}
        selectedCountry={selectedCountry}
        onMarkerClick={handleMarkerClick}
        onMarkerHover={handleMarkerHover}
        onCountryHover={handleCountryHover}
        onCountryClick={handleCountryClick}
        greenEffectEnabled={greenGlobeEffect}
        globeMode={globeMode}
      />
      
      <Header />
      <FiltersPanel />
      <EventPanel 
        onFocus={handleFocusEvent} 
        onTrackFlight={handleTrackFlight}
        onSatTrack={handleSatTrack}
      />
      <EventList onEventClick={handleEventClick} />
      
      <GlobeControls 
        onZoomIn={() => globeRef.current?.zoomIn()}
        onZoomOut={() => globeRef.current?.zoomOut()}
        onReset={() => globeRef.current?.resetView()}
        onToggleRotation={() => globeRef.current?.toggleAutoRotate()}
        greenEffectEnabled={greenGlobeEffect}
        onToggleGreenEffect={() => setGreenGlobeEffect(prev => !prev)}
        globeMode={globeMode}
        onToggleGlobeMode={() => setGlobeMode(prev => prev === 'tactical' ? 'satellite' : 'tactical')}
      />
      
      {tooltipData && (
        <Tooltip 
          event={tooltipData.event}
          x={tooltipData.x}
          y={tooltipData.y}
        />
      )}
      
      {countryTooltip && !tooltipData && (
        <div 
          className="country-tooltip"
          style={{ left: countryTooltip.x + 15, top: countryTooltip.y + 15 }}
        >
          <span className="country-name">{countryTooltip.name}</span>
          <span className="country-hint">CLICK FOR INTEL</span>
        </div>
      )}
      
      {selectedCountry && (
        <>
          <div className="country-backdrop" onClick={handleCloseCountryPanel} />
          <CountryPanel 
            countryName={selectedCountry} 
            onClose={handleCloseCountryPanel}
          />
        </>
      )}
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <EventsProvider>
        <AppContent />
      </EventsProvider>
    </ErrorBoundary>
  );
}

export default App;
