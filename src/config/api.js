/**
 * API Configuration for GridWatcher
 * Contains API endpoints and keys for various data sources
 */

// API Keys - In production, these should be environment variables
export const API_CONFIG = {
  // OpenSky Network - Free flight tracking API (no key needed for basic access)
  openSky: {
    baseUrl: 'https://opensky-network.org/api',
    // For authenticated requests (higher rate limits):
    // username: 'YOUR_USERNAME',
    // password: 'YOUR_PASSWORD'
  },

  // USGS Earthquake API - Free, no key needed
  usgs: {
    baseUrl: 'https://earthquake.usgs.gov/fdsnws/event/1',
  },

  // EONET (NASA Earth Observatory Natural Event Tracker) - Free, no key needed
  eonet: {
    baseUrl: 'https://eonet.gsfc.nasa.gov/api/v3',
  },

  // GDACS (Global Disaster Alert and Coordination System) - Free
  gdacs: {
    baseUrl: 'https://www.gdacs.org/gdacsapi/api',
  },

  // NewsData.io - Free tier available
  newsData: {
    baseUrl: 'https://newsdata.io/api/1',
    apiKey: import.meta.env.VITE_NEWSDATA_API_KEY || 'pub_demo',
  },

  // GNews API - Free tier
  gnews: {
    baseUrl: 'https://gnews.io/api/v4',
    apiKey: import.meta.env.VITE_GNEWS_API_KEY || 'demo',
  },

  // Proxy for CORS issues (optional - use your own or a service)
  corsProxy: 'https://corsproxy.io/?',
};

// Earth texture URLs - high resolution locally-hosted NASA textures
export const EARTH_TEXTURES = {
  // NASA Blue Marble 5K (day) - satellite imagery (5400x2700, locally hosted)
  dayMap: '/textures/earth-day-5k.jpg',
  // NASA night lights 4K (3600x1800, locally hosted)
  nightMap: '/textures/earth-night-4k.jpg',
  // Bump/topology map
  bumpMap: 'https://unpkg.com/three-globe/example/img/earth-topology.png',
  // Specular map (water reflection)
  specularMap: 'https://unpkg.com/three-globe/example/img/earth-water.png',
  // Cloud layer - NASA 2K cloud composite (locally hosted)
  cloudsMap: '/textures/earth-clouds-2k.jpg',
  // Fallback lower-res textures (CDN-hosted)
  dayMapFallback: 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
  nightMapFallback: 'https://unpkg.com/three-globe/example/img/earth-night.jpg',
  cloudsMapFallback: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png',
};

// Data refresh intervals (in milliseconds)
export const REFRESH_INTERVALS = {
  flights: 10000,      // 10 seconds
  earthquakes: 60000,  // 1 minute
  weather: 300000,     // 5 minutes
  news: 300000,        // 5 minutes
  disasters: 300000,   // 5 minutes
};

// Category definitions with colors and icons
export const EVENT_CATEGORIES = {
  flight: {
    name: 'Flights',
    color: 0x22c55e,
    cssColor: '#22c55e',
    icon: '✈️',
  },
  earthquake: {
    name: 'Earthquakes',
    color: 0xf97316,
    cssColor: '#f97316',
    icon: '🌍',
    severity: ['Minor (2.0-3.9)', 'Light (4.0-4.9)', 'Moderate (5.0-5.9)', 'Strong (6.0-6.9)', 'Major (7.0-7.9)', 'Great (8.0+)']
  },
  storm: {
    name: 'Storms & Cyclones',
    color: 0x8b5cf6,
    cssColor: '#8b5cf6',
    icon: '🌀',
    severity: ['Tropical Depression', 'Tropical Storm', 'Category 1', 'Category 2', 'Category 3', 'Category 4', 'Category 5']
  },
  volcano: {
    name: 'Volcanic Activity',
    color: 0xef4444,
    cssColor: '#ef4444',
    icon: '🌋',
    severity: ['Unrest', 'Minor Eruption', 'Moderate Eruption', 'Major Eruption', 'Violent Eruption']
  },
  wildfire: {
    name: 'Wildfires',
    color: 0xf59e0b,
    cssColor: '#f59e0b',
    icon: '🔥',
    severity: ['Contained', 'Active - Small', 'Active - Medium', 'Active - Large', 'Out of Control']
  },
  flood: {
    name: 'Floods',
    color: 0x3b82f6,
    cssColor: '#3b82f6',
    icon: '🌊',
    severity: ['Minor Flooding', 'Moderate Flooding', 'Major Flooding', 'Severe Flooding']
  },
  conflict: {
    name: 'Conflicts & Wars',
    color: 0xdc2626,
    cssColor: '#dc2626',
    icon: '⚔️',
    severity: ['Tensions', 'Skirmish', 'Armed Conflict', 'War Zone']
  },
  news: {
    name: 'Breaking News',
    color: 0xeab308,
    cssColor: '#eab308',
    icon: '📰',
  },
  'severe-weather': {
    name: 'Severe Weather',
    color: 0x06b6d4,
    cssColor: '#06b6d4',
    icon: '⛈️',
    severity: ['Watch', 'Advisory', 'Warning', 'Emergency']
  },
  tsunami: {
    name: 'Tsunami',
    color: 0x0891b2,
    cssColor: '#0891b2',
    icon: '🌊',
  },
  drought: {
    name: 'Drought',
    color: 0xd97706,
    cssColor: '#d97706',
    icon: '☀️',
  },
  iceberg: {
    name: 'Icebergs',
    color: 0x67e8f9,
    cssColor: '#67e8f9',
    icon: '🧊',
  },
};

export const CATEGORY_LIST = Object.entries(EVENT_CATEGORIES).map(([id, data]) => ({
  id,
  name: data.name,
  icon: data.icon,
  color: data.cssColor,
}));
