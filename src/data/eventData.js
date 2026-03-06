/**
 * Mock event data for GridWatcher
 */

export function generateMockEvents() {
  const events = [];

  // Storms
  events.push(
    {
      id: 'storm-001',
      category: 'storm',
      title: 'Typhoon Himawari',
      location: 'Western Pacific Ocean',
      lat: 18.5,
      lng: 128.3,
      severity: 4,
      description: 'A powerful Category 4 typhoon with sustained winds of 150 mph, moving northwest at 15 mph. Expected to intensify over the next 24 hours.',
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      data: {
        'Wind Speed': '150 mph',
        'Pressure': '935 mb',
        'Movement': 'NW at 15 mph',
        'Radius': '250 miles'
      }
    },
    {
      id: 'storm-002',
      category: 'storm',
      title: 'Hurricane Elena',
      location: 'Caribbean Sea',
      lat: 16.2,
      lng: -68.5,
      severity: 3,
      description: 'Category 3 hurricane approaching the Lesser Antilles. Storm surge warnings in effect for coastal areas.',
      timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
      data: {
        'Wind Speed': '120 mph',
        'Pressure': '955 mb',
        'Movement': 'WNW at 12 mph',
        'Radius': '180 miles'
      }
    },
    {
      id: 'storm-003',
      category: 'storm',
      title: 'Cyclone Amara',
      location: 'Indian Ocean',
      lat: -15.8,
      lng: 65.2,
      severity: 2,
      description: 'Tropical cyclone with intensifying conditions. Shipping advisories issued for the region.',
      timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
      data: {
        'Wind Speed': '95 mph',
        'Pressure': '975 mb',
        'Movement': 'SW at 8 mph',
        'Radius': '120 miles'
      }
    }
  );

  // Earthquakes
  events.push(
    {
      id: 'quake-001',
      category: 'earthquake',
      title: 'M6.8 Sumatra Earthquake',
      location: 'Sumatra, Indonesia',
      lat: -0.78,
      lng: 99.65,
      severity: 4,
      description: 'Strong earthquake at shallow depth. Tsunami warning issued for nearby coastal areas. Damage reported in several villages.',
      timestamp: new Date(Date.now() - 1 * 3600000).toISOString(),
      data: {
        'Magnitude': '6.8',
        'Depth': '18 km',
        'Felt Reports': '1,245',
        'Alert Level': 'Orange'
      }
    },
    {
      id: 'quake-002',
      category: 'earthquake',
      title: 'M5.4 Chile Coast',
      location: 'Offshore Valparaíso, Chile',
      lat: -33.12,
      lng: -72.45,
      severity: 2,
      description: 'Moderate earthquake offshore. No tsunami threat. Minor shaking felt in coastal communities.',
      timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
      data: {
        'Magnitude': '5.4',
        'Depth': '35 km',
        'Felt Reports': '342',
        'Alert Level': 'Green'
      }
    },
    {
      id: 'quake-003',
      category: 'earthquake',
      title: 'M7.2 Alaska Peninsula',
      location: 'Alaska, USA',
      lat: 56.45,
      lng: -157.82,
      severity: 5,
      description: 'Major earthquake in seismically active region. Tsunami evaluation underway. Residents advised to move to higher ground.',
      timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
      data: {
        'Magnitude': '7.2',
        'Depth': '22 km',
        'Felt Reports': '89',
        'Alert Level': 'Red'
      }
    },
    {
      id: 'quake-004',
      category: 'earthquake',
      title: 'M4.7 Greece',
      location: 'Aegean Sea, Greece',
      lat: 37.85,
      lng: 25.12,
      severity: 1,
      description: 'Light earthquake in the Aegean Sea. Felt on nearby islands. No damage reported.',
      timestamp: new Date(Date.now() - 6 * 3600000).toISOString(),
      data: {
        'Magnitude': '4.7',
        'Depth': '12 km',
        'Felt Reports': '156',
        'Alert Level': 'Green'
      }
    }
  );

  // Volcanoes
  events.push(
    {
      id: 'volcano-001',
      category: 'volcano',
      title: 'Mount Etna Eruption',
      location: 'Sicily, Italy',
      lat: 37.751,
      lng: 14.993,
      severity: 2,
      description: 'Strombolian activity with lava fountains reaching 200 meters. Ash emissions affecting nearby towns. Airport operations limited.',
      timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
      data: {
        'Alert Level': 'Orange',
        'Ash Height': '4.5 km',
        'Lava Flow': 'Active',
        'Affected Area': '15 km radius'
      }
    },
    {
      id: 'volcano-002',
      category: 'volcano',
      title: 'Sakurajima Activity',
      location: 'Kagoshima, Japan',
      lat: 31.585,
      lng: 130.657,
      severity: 3,
      description: 'Explosive eruption with pyroclastic flows observed. Exclusion zone expanded to 3 kilometers.',
      timestamp: new Date(Date.now() - 12 * 3600000).toISOString(),
      data: {
        'Alert Level': 'Red',
        'Ash Height': '6.2 km',
        'Explosion Count': '8 (24hr)',
        'Affected Area': '3 km radius'
      }
    },
    {
      id: 'volcano-003',
      category: 'volcano',
      title: 'Kilauea Unrest',
      location: 'Hawaii, USA',
      lat: 19.421,
      lng: -155.287,
      severity: 1,
      description: 'Elevated seismic activity and ground deformation detected. Scientists monitoring for potential eruption.',
      timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
      data: {
        'Alert Level': 'Yellow',
        'Earthquakes': '47 (24hr)',
        'Deformation': '2.3 cm uplift',
        'SO2 Emissions': 'Elevated'
      }
    }
  );

  // Floods
  events.push(
    {
      id: 'flood-001',
      category: 'flood',
      title: 'Mekong River Flooding',
      location: 'Mekong Delta, Vietnam',
      lat: 10.28,
      lng: 105.68,
      severity: 3,
      description: 'Severe flooding from monsoon rains affecting multiple provinces. Over 50,000 people evacuated. Agricultural damage extensive.',
      timestamp: new Date(Date.now() - 6 * 3600000).toISOString(),
      data: {
        'Flood Stage': '3.2m above normal',
        'Affected Population': '50,000+',
        'Evacuations': 'Ongoing',
        'Agricultural Impact': 'Severe'
      }
    },
    {
      id: 'flood-002',
      category: 'flood',
      title: 'Brisbane Flash Floods',
      location: 'Brisbane, Australia',
      lat: -27.47,
      lng: 153.02,
      severity: 2,
      description: 'Heavy rainfall causing flash flooding in urban areas. Emergency services responding to multiple rescue calls.',
      timestamp: new Date(Date.now() - 10 * 3600000).toISOString(),
      data: {
        'Rainfall': '180mm (24hr)',
        'Rivers Affected': '3',
        'Roads Closed': '12',
        'Emergency Calls': '234'
      }
    }
  );

  // Wildfires
  events.push(
    {
      id: 'fire-001',
      category: 'wildfire',
      title: 'Sierra Nevada Wildfire',
      location: 'California, USA',
      lat: 38.92,
      lng: -120.45,
      severity: 4,
      description: 'Fast-moving wildfire spreading through forested areas. Multiple communities under evacuation orders. 0% contained.',
      timestamp: new Date(Date.now() - 15 * 3600000).toISOString(),
      data: {
        'Area Burned': '45,000 acres',
        'Containment': '0%',
        'Structures Threatened': '2,500',
        'Personnel': '4,200'
      }
    },
    {
      id: 'fire-002',
      category: 'wildfire',
      title: 'Portugal Forest Fire',
      location: 'Algarve, Portugal',
      lat: 37.25,
      lng: -8.45,
      severity: 3,
      description: 'Large wildfire in cork oak forest. International firefighting assistance requested. Tourist areas evacuated.',
      timestamp: new Date(Date.now() - 20 * 3600000).toISOString(),
      data: {
        'Area Burned': '12,000 hectares',
        'Containment': '25%',
        'Aircraft Deployed': '8',
        'Personnel': '850'
      }
    },
    {
      id: 'fire-003',
      category: 'wildfire',
      title: 'Australian Bushfire',
      location: 'New South Wales, Australia',
      lat: -33.15,
      lng: 150.42,
      severity: 2,
      description: 'Bushfire burning in remote area. Fire crews working to establish containment lines before wind change.',
      timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
      data: {
        'Area Burned': '5,200 hectares',
        'Containment': '40%',
        'Fire Danger': 'Very High',
        'Personnel': '120'
      }
    }
  );

  // Severe Weather
  events.push(
    {
      id: 'weather-001',
      category: 'severe-weather',
      title: 'Tornado Outbreak',
      location: 'Oklahoma, USA',
      lat: 35.48,
      lng: -97.52,
      severity: 3,
      description: 'Multiple tornadoes reported. Tornado Emergency declared for metropolitan area. Seek shelter immediately.',
      timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
      data: {
        'Tornadoes Confirmed': '3',
        'Max Rating': 'EF3',
        'Hail Size': '2.5 inches',
        'Warnings Active': '5 counties'
      }
    },
    {
      id: 'weather-002',
      category: 'severe-weather',
      title: 'Severe Thunderstorm',
      location: 'Bangladesh',
      lat: 23.78,
      lng: 90.42,
      severity: 2,
      description: 'Intense thunderstorm system with damaging winds and heavy rain. Flash flood warnings in effect.',
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      data: {
        'Wind Gusts': '85 mph',
        'Rainfall Rate': '4 inches/hr',
        'Lightning Strikes': '12,000+',
        'Duration': '3 hours'
      }
    },
    {
      id: 'weather-003',
      category: 'severe-weather',
      title: 'Arctic Blizzard',
      location: 'Northern Canada',
      lat: 64.28,
      lng: -96.05,
      severity: 2,
      description: 'Extreme blizzard conditions with near-zero visibility. Travel impossible. Communities isolated.',
      timestamp: new Date(Date.now() - 18 * 3600000).toISOString(),
      data: {
        'Wind Speed': '65 mph',
        'Snowfall': '45 cm',
        'Temperature': '-35°C',
        'Visibility': '< 100m'
      }
    }
  );

  return events;
}
