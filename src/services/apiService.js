/**
 * API Service for GridWatcher
 * Fetches real-time data from various sources
 */

import { API_CONFIG } from '../config/api.js';

/**
 * Fetch with timeout and error handling
 */
async function fetchWithTimeout(url, options = {}, timeout = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * Map a single adsb.lol aircraft object to our event format.
 */
function mapAdsbAircraft(ac) {
  const callsign = (ac.flight || '').trim() || ac.r || ac.hex || 'Unknown';
  const altFt = typeof ac.alt_baro === 'number' ? ac.alt_baro : 0;
  const speedKts = ac.gs || 0;
  const heading = ac.track || 0;
  const vrate = ac.baro_rate || 0;
  return {
    id: `flight-${ac.hex}`,
    category: 'flight',
    icao24: ac.hex,
    callsign,
    title: `${callsign}${ac.r ? ' · ' + ac.r : ''}`,
    location: ac.r || ac.hex || 'Unknown',
    lat: ac.lat,
    lng: ac.lon,
    altitude: altFt / 3.281,
    velocity: speedKts / 1.944,
    heading,
    verticalRate: vrate / 196.85,
    onGround: false,
    timestamp: new Date().toISOString(),
    description: `Flight ${callsign} at ${Math.round(altFt).toLocaleString()} ft, ${Math.round(speedKts)} knots`,
    data: {
      'Callsign': callsign,
      'Registration': ac.r || 'N/A',
      'Aircraft Type': ac.t || 'N/A',
      'Altitude': `${Math.round(altFt).toLocaleString()} ft`,
      'Speed': `${Math.round(speedKts)} knots`,
      'Heading': `${Math.round(heading)}°`,
      'Vertical Rate': `${Math.round(vrate)} ft/min`,
    }
  };
}

/**
 * Fetch live flight data from adsb.lol using 3 parallel regional queries
 * that together cover the entire globe, then deduplicate by ICAO hex.
 * Falls back to OpenSky if all regional queries fail.
 */
export async function fetchFlights() {
  // Three equatorial centre points ~120° apart give near-global coverage at r=8000nm
  const REGIONS = [
    { lat: 30, lon: -60, r: 8000 },  // Americas
    { lat: 30, lon:  60, r: 8000 },  // Europe / Africa / W-Asia
    { lat:  0, lon: 170, r: 8000 },  // Asia-Pacific
  ];

  try {
    const responses = await Promise.all(
      REGIONS.map(({ lat, lon, r }) =>
        fetchWithTimeout(`https://api.airplanes.live/v2/point/${lat}/${lon}/${r}`, {}, 15000)
      )
    );
    const datasets = await Promise.all(responses.map(r => r.json()));

    // Merge and deduplicate by hex code, filter invalid positions
    const seen = new Set();
    const flights = [];
    for (const data of datasets) {
      for (const ac of (data.ac || [])) {
        if (!ac.lat || !ac.lon || seen.has(ac.hex)) continue;
        if (typeof ac.alt_baro !== 'number') continue; // skip 'ground' string
        seen.add(ac.hex);
        flights.push(mapAdsbAircraft(ac));
      }
    }
    if (flights.length > 0) return flights.slice(0, 3000);
  } catch (err) {
    console.warn('airplanes.live regional fetch failed, trying OpenSky:', err.message);
  }

  // Fallback: OpenSky Network
  try {
    const response = await fetchWithTimeout(`${API_CONFIG.openSky.baseUrl}/states/all`, {}, 15000);
    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } catch { throw new Error('OpenSky non-JSON response'); }
    if (!data.states) return [];
    return data.states
      .filter(s => s[6] !== null && s[5] !== null && !s[8])
      .slice(0, 1000)
      .map(s => {
        const callsign = (s[1] || '').trim() || 'Unknown';
        const altM = s[7] || s[13] || 0;
        const speedMs = s[9] || 0;
        return {
          id: `flight-${s[0]}`,
          category: 'flight',
          icao24: s[0],
          callsign,
          title: `${callsign} - ${s[2]}`,
          location: s[2],
          lat: s[6],
          lng: s[5],
          altitude: altM,
          velocity: speedMs,
          heading: s[10] || 0,
          verticalRate: s[11] || 0,
          onGround: false,
          timestamp: new Date(s[4] * 1000).toISOString(),
          description: `Flight ${callsign} from ${s[2]} at ${Math.round(altM * 3.281).toLocaleString()} ft, ${Math.round(speedMs * 1.944)} knots`,
          data: {
            'Callsign': callsign,
            'Origin': s[2],
            'Altitude': `${Math.round(altM * 3.281).toLocaleString()} ft`,
            'Speed': `${Math.round(speedMs * 1.944)} knots`,
            'Heading': `${Math.round(s[10] || 0)}°`,
            'Vertical Rate': `${Math.round((s[11] || 0) * 196.85)} ft/min`,
          }
        };
      });
  } catch (error) {
    console.error('Failed to fetch flights:', error);
    return [];
  }
}

/**
 * Fetch earthquake data from USGS
 */
export async function fetchEarthquakes(minMagnitude = 2.5, timeRange = 'day') {
  try {
    const timeRanges = {
      hour: 'all_hour',
      day: 'all_day',
      week: 'all_week',
      month: 'all_month',
    };
    const feedKey = timeRanges[timeRange] || 'all_day';
    // Use the USGS feed endpoint — the time window is part of the path
    const url = `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${feedKey}.geojson`;
    
    const response = await fetchWithTimeout(url);
    const data = await response.json();
    
    return data.features.map(feature => {
      const props = feature.properties;
      const coords = feature.geometry.coordinates;
      const magnitude = props.mag;
      
      // Calculate severity based on magnitude
      let severity = 1;
      if (magnitude >= 8) severity = 6;
      else if (magnitude >= 7) severity = 5;
      else if (magnitude >= 6) severity = 4;
      else if (magnitude >= 5) severity = 3;
      else if (magnitude >= 4) severity = 2;
      
      return {
        id: `quake-${feature.id}`,
        category: 'earthquake',
        title: `M${magnitude.toFixed(1)} - ${props.place}`,
        location: props.place,
        lat: coords[1],
        lng: coords[0],
        depth: coords[2],
        magnitude: magnitude,
        severity: severity,
        timestamp: new Date(props.time).toISOString(),
        description: `${props.type} of magnitude ${magnitude.toFixed(1)} at depth of ${coords[2].toFixed(1)} km. ${props.tsunami ? 'Tsunami warning issued.' : ''}`,
        url: props.url,
        data: {
          'Magnitude': magnitude.toFixed(1),
          'Depth': `${coords[2].toFixed(1)} km`,
          'Type': props.type,
          'Status': props.status,
          'Felt Reports': props.felt || 'N/A',
          'Tsunami': props.tsunami ? 'Yes' : 'No',
          'Alert Level': props.alert || 'None',
        }
      };
    });
  } catch (error) {
    console.error('Failed to fetch earthquakes:', error);
    return [];
  }
}

/**
 * Fetch natural events from NASA EONET
 */
export async function fetchNaturalEvents(days = 30) {
  try {
    const url = `${API_CONFIG.eonet.baseUrl}/events?days=${days}&status=open`;
    
    const response = await fetchWithTimeout(url);
    const data = await response.json();
    
    // Map EONET categories to our categories
    const categoryMap = {
      'wildfires': 'wildfire',
      'volcanoes': 'volcano',
      'severeStorms': 'storm',
      'floods': 'flood',
      'earthquakes': 'earthquake',
      'drought': 'drought',
      'seaLakeIce': 'iceberg',
      'snow': 'severe-weather',
      'dustHaze': 'severe-weather',
      'waterColor': 'flood',
      'landslides': 'earthquake',
      'manmade': 'news',
      'tempExtremes': 'severe-weather',
    };

    return data.events
      .filter(event => {
        if (!event.geometry || event.geometry.length === 0) return false;
        // Skip events whose only geometry entries are non-Point (e.g. Polygon)
        return event.geometry.some(g => g.type === 'Point');
      })
      .map(event => {
        // Use the most recent Point geometry entry
        const latestGeo = [...event.geometry].reverse().find(g => g.type === 'Point');
        const coords = latestGeo.coordinates;
        const categoryId = event.categories[0]?.id || 'unknown';
        
        return {
          id: `eonet-${event.id}`,
          category: categoryMap[categoryId] || 'severe-weather',
          title: event.title,
          location: event.sources?.[0]?.id || 'Earth',
          lat: coords[1],
          lng: coords[0],
          severity: 2,
          timestamp: latestGeo.date,
          description: `${event.title}. Source: ${event.sources?.map(s => s.id).join(', ') || 'NASA EONET'}`,
          url: event.sources?.[0]?.url,
          data: {
            'Category': event.categories[0]?.title || 'Unknown',
            'Source': event.sources?.map(s => s.id).join(', ') || 'NASA',
            'Last Updated': new Date(latestGeo.date).toLocaleString(),
            'Status': event.closed ? 'Closed' : 'Active',
          }
        };
      });
  } catch (error) {
    console.error('Failed to fetch natural events:', error);
    return [];
  }
}

/**
 * Generate conflict/war zone data
 * Note: In production, you'd use a real conflict API
 */
export function getConflictZones() {
  // Current major conflict zones (as of the knowledge cutoff)
  // These would be fetched from a real API in production
  return [
    {
      id: 'conflict-ukraine',
      category: 'conflict',
      title: 'Ukraine-Russia War',
      location: 'Ukraine',
      lat: 48.3794,
      lng: 31.1656,
      severity: 4,
      timestamp: new Date().toISOString(),
      description: 'Ongoing armed conflict between Ukraine and Russia. Major combat operations continue across eastern and southern regions.',
      data: {
        'Status': 'Active War Zone',
        'Started': 'February 2022',
        'Type': 'International Armed Conflict',
        'Affected Area': 'Multiple regions',
      }
    },
    {
      id: 'conflict-gaza',
      category: 'conflict',
      title: 'Israel-Gaza Conflict',
      location: 'Gaza Strip',
      lat: 31.3547,
      lng: 34.3088,
      severity: 4,
      timestamp: new Date().toISOString(),
      description: 'Intense military operations in Gaza Strip. Humanitarian crisis ongoing.',
      data: {
        'Status': 'Active Conflict',
        'Type': 'Armed Conflict',
        'Affected Area': 'Gaza Strip',
      }
    },
    {
      id: 'conflict-sudan',
      category: 'conflict',
      title: 'Sudan Civil War',
      location: 'Sudan',
      lat: 15.5007,
      lng: 32.5599,
      severity: 4,
      timestamp: new Date().toISOString(),
      description: 'Civil war between Sudanese Armed Forces and Rapid Support Forces. Severe humanitarian impact.',
      data: {
        'Status': 'Active Civil War',
        'Started': 'April 2023',
        'Type': 'Civil War',
        'Affected Region': 'Nationwide',
      }
    },
    {
      id: 'conflict-myanmar',
      category: 'conflict',
      title: 'Myanmar Civil War',
      location: 'Myanmar',
      lat: 19.7633,
      lng: 96.0785,
      severity: 3,
      timestamp: new Date().toISOString(),
      description: 'Ongoing civil war following 2021 military coup. Multiple armed resistance groups active.',
      data: {
        'Status': 'Active Civil War',
        'Started': '2021',
        'Type': 'Civil War',
      }
    },
    {
      id: 'conflict-syria',
      category: 'conflict',
      title: 'Syria Conflict',
      location: 'Syria',
      lat: 34.8021,
      lng: 38.9968,
      severity: 3,
      timestamp: new Date().toISOString(),
      description: 'Ongoing multi-sided civil war with international involvement.',
      data: {
        'Status': 'Active Conflict',
        'Started': '2011',
        'Type': 'Civil War',
      }
    },
    {
      id: 'conflict-yemen',
      category: 'conflict',
      title: 'Yemen War',
      location: 'Yemen',
      lat: 15.5527,
      lng: 48.5164,
      severity: 3,
      timestamp: new Date().toISOString(),
      description: 'Civil war with Saudi-led coalition involvement. Severe humanitarian crisis.',
      data: {
        'Status': 'Active Conflict',
        'Started': '2014',
        'Type': 'Civil War / Proxy War',
      }
    },
    {
      id: 'conflict-ethiopia',
      category: 'conflict',
      title: 'Ethiopia - Regional Conflicts',
      location: 'Ethiopia',
      lat: 9.145,
      lng: 40.4897,
      severity: 2,
      timestamp: new Date().toISOString(),
      description: 'Multiple regional conflicts including Amhara and Oromia regions.',
      data: {
        'Status': 'Active Insurgencies',
        'Type': 'Internal Conflict',
      }
    },
    {
      id: 'conflict-haiti',
      category: 'conflict',
      title: 'Haiti Gang Violence Crisis',
      location: 'Haiti',
      lat: 18.9712,
      lng: -72.2852,
      severity: 3,
      timestamp: new Date().toISOString(),
      description: 'Severe gang violence and state collapse. UN mission deployed.',
      data: {
        'Status': 'State of Emergency',
        'Type': 'Gang Warfare / State Collapse',
      }
    },
    {
      id: 'conflict-drc',
      category: 'conflict',
      title: 'DRC - M23 Conflict',
      location: 'Democratic Republic of Congo',
      lat: -1.6596,
      lng: 29.2200,
      severity: 3,
      timestamp: new Date().toISOString(),
      description: 'Armed conflict in eastern DRC involving M23 rebels and other armed groups.',
      data: {
        'Status': 'Active Armed Conflict',
        'Region': 'North Kivu',
        'Type': 'Insurgency',
      }
    },
  ];
}

/**
 * Fetch breaking news with location data
 * Using mock data - in production, use NewsAPI, GNews, or similar
 */
export async function fetchNews() {
  // In production, you would use:
  // const url = `${API_CONFIG.gnews.baseUrl}/search?q=breaking&token=${API_CONFIG.gnews.apiKey}`;
  
  // Mock breaking news with locations
  const mockNews = [
    {
      id: 'news-001',
      category: 'news',
      title: 'Major Summit in Geneva',
      location: 'Geneva, Switzerland',
      lat: 46.2044,
      lng: 6.1432,
      severity: 1,
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      description: 'World leaders gather for emergency climate summit in Geneva.',
      data: {
        'Type': 'Political',
        'Source': 'Reuters',
      }
    },
    {
      id: 'news-002',
      category: 'news',
      title: 'Tech Industry Announcement',
      location: 'San Francisco, USA',
      lat: 37.7749,
      lng: -122.4194,
      severity: 1,
      timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
      description: 'Major technology company announces breakthrough in AI development.',
      data: {
        'Type': 'Technology',
        'Source': 'Bloomberg',
      }
    },
    {
      id: 'news-003',
      category: 'news',
      title: 'Economic Summit',
      location: 'Tokyo, Japan',
      lat: 35.6762,
      lng: 139.6503,
      severity: 1,
      timestamp: new Date(Date.now() - 6 * 3600000).toISOString(),
      description: 'G7 finance ministers meet to discuss global economic stability.',
      data: {
        'Type': 'Economic',
        'Source': 'Nikkei',
      }
    },
  ];

  return mockNews;
}

/**
 * Aggregate all data sources
 */
export async function fetchAllData(options = {}) {
  const {
    includeFlights = true,
    includeEarthquakes = true,
    includeNaturalEvents = true,
    includeConflicts = true,
    includeNews = true,
  } = options;

  const results = {
    flights: [],
    earthquakes: [],
    naturalEvents: [],
    conflicts: [],
    news: [],
    errors: [],
  };

  const promises = [];

  if (includeFlights) {
    promises.push(
      fetchFlights()
        .then(data => { results.flights = data; })
        .catch(err => { results.errors.push({ source: 'flights', error: err.message }); })
    );
  }

  if (includeEarthquakes) {
    promises.push(
      fetchEarthquakes(2.5)
        .then(data => { results.earthquakes = data; })
        .catch(err => { results.errors.push({ source: 'earthquakes', error: err.message }); })
    );
  }

  if (includeNaturalEvents) {
    promises.push(
      fetchNaturalEvents(30)
        .then(data => { results.naturalEvents = data; })
        .catch(err => { results.errors.push({ source: 'naturalEvents', error: err.message }); })
    );
  }

  if (includeConflicts) {
    results.conflicts = getConflictZones();
  }

  if (includeNews) {
    promises.push(
      fetchNews()
        .then(data => { results.news = data; })
        .catch(err => { results.errors.push({ source: 'news', error: err.message }); })
    );
  }

  await Promise.all(promises);

  // Combine all events into a single array
  const allEvents = [
    ...results.flights,
    ...results.earthquakes,
    ...results.naturalEvents,
    ...results.conflicts,
    ...results.news,
  ];

  // Log any errors for debugging
  if (results.errors.length > 0) {
    console.warn('Some data sources had errors:', results.errors);
  }

  return allEvents;
}
