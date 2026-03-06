import { useState, useEffect, useCallback, useMemo, createContext, useContext, useRef } from 'react';
import { fetchAllData } from '../services/apiService';
import { CATEGORY_LIST } from '../config/api';

// Create context
const EventsContext = createContext(null);

// Default filter state with all categories
const defaultFilters = CATEGORY_LIST.reduce((acc, cat) => {
  // Show flights off by default (too many), everything else on
  acc[cat.id] = cat.id !== 'flight';
  return acc;
}, {});

/**
 * Events Provider Component
 */
export function EventsProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [filters, setFilters] = useState(defaultFilters);
  const [lastUpdate, setLastUpdate] = useState(null);
  const refreshIntervalRef = useRef(null);

  // Load events from all API sources
  const loadEvents = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    
    try {
      const data = await fetchAllData();
      setEvents(data);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Failed to load events:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load events on mount and set up refresh interval
  useEffect(() => {
    loadEvents();

    // Refresh data every 2 minutes
    refreshIntervalRef.current = setInterval(() => {
      loadEvents(false); // Don't show loading spinner on background refresh
    }, 120000);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [loadEvents]);

  // Get filtered events - default to showing if category not in filters
  const filteredEvents = useMemo(
    () => events.filter(event => filters[event.category] !== false),
    [events, filters]
  );

  // Calculate stats (memoized to avoid re-filtering on every render)
  const stats = useMemo(() => ({
    total: events.length,
    flights: events.filter(e => e.category === 'flight').length,
    weather: events.filter(e => ['storm', 'severe-weather', 'flood', 'drought'].includes(e.category)).length,
    disaster: events.filter(e => ['earthquake', 'volcano', 'wildfire', 'tsunami'].includes(e.category)).length,
    conflicts: events.filter(e => e.category === 'conflict').length,
    news: events.filter(e => e.category === 'news').length
  }), [events]);

  // Toggle filter
  const toggleFilter = useCallback((category) => {
    setFilters(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  }, []);

  // Set all filters
  const setAllFilters = useCallback((enabled) => {
    setFilters(
      CATEGORY_LIST.reduce((acc, cat) => {
        acc[cat.id] = enabled;
        return acc;
      }, {})
    );
  }, []);

  // Toggle flights specifically (commonly used)
  const toggleFlights = useCallback(() => {
    setFilters(prev => ({
      ...prev,
      flight: !prev.flight
    }));
  }, []);

  // Select event
  const selectEvent = useCallback((event) => {
    setSelectedEvent(event);
  }, []);

  // Clear selected event
  const clearSelectedEvent = useCallback(() => {
    setSelectedEvent(null);
  }, []);

  // Refresh data manually
  const refreshData = useCallback(() => {
    loadEvents(true);
  }, [loadEvents]);

  const value = {
    events,
    filteredEvents,
    loading,
    error,
    filters,
    stats,
    selectedEvent,
    lastUpdate,
    toggleFilter,
    setAllFilters,
    toggleFlights,
    selectEvent,
    clearSelectedEvent,
    refreshData
  };

  return (
    <EventsContext.Provider value={value}>
      {children}
    </EventsContext.Provider>
  );
}

/**
 * Hook to use events context
 */
export function useEvents() {
  const context = useContext(EventsContext);
  if (!context) {
    throw new Error('useEvents must be used within EventsProvider');
  }
  return context;
}

/**
 * Format timestamp to readable date
 */
export function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  };
  return date.toLocaleDateString('en-US', options);
}

/**
 * Get relative time string
 */
export function getRelativeTime(timestamp) {
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return then.toLocaleDateString();
}
