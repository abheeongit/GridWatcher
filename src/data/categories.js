/**
 * Event categories with their visual properties
 */
export const EVENT_CATEGORIES = {
  storm: {
    name: 'Storms & Cyclones',
    color: 0x8b5cf6,
    cssColor: '#8b5cf6',
    icon: '🌀',
    severity: ['Tropical Depression', 'Tropical Storm', 'Category 1', 'Category 2', 'Category 3', 'Category 4', 'Category 5']
  },
  earthquake: {
    name: 'Earthquakes',
    color: 0xf97316,
    cssColor: '#f97316',
    icon: '🌍',
    severity: ['Minor (2.0-3.9)', 'Light (4.0-4.9)', 'Moderate (5.0-5.9)', 'Strong (6.0-6.9)', 'Major (7.0-7.9)', 'Great (8.0+)']
  },
  volcano: {
    name: 'Volcanic Activity',
    color: 0xef4444,
    cssColor: '#ef4444',
    icon: '🌋',
    severity: ['Unrest', 'Minor Eruption', 'Moderate Eruption', 'Major Eruption', 'Violent Eruption']
  },
  flood: {
    name: 'Floods',
    color: 0x3b82f6,
    cssColor: '#3b82f6',
    icon: '🌊',
    severity: ['Minor Flooding', 'Moderate Flooding', 'Major Flooding', 'Severe Flooding']
  },
  wildfire: {
    name: 'Wildfires',
    color: 0xf59e0b,
    cssColor: '#f59e0b',
    icon: '🔥',
    severity: ['Contained', 'Active - Small', 'Active - Medium', 'Active - Large', 'Out of Control']
  },
  'severe-weather': {
    name: 'Severe Weather',
    color: 0x06b6d4,
    cssColor: '#06b6d4',
    icon: '⛈️',
    severity: ['Watch', 'Advisory', 'Warning', 'Emergency']
  }
};

export const CATEGORY_LIST = [
  { id: 'storm', name: 'Storms & Cyclones' },
  { id: 'earthquake', name: 'Earthquakes' },
  { id: 'volcano', name: 'Volcanic Activity' },
  { id: 'flood', name: 'Floods' },
  { id: 'wildfire', name: 'Wildfires' },
  { id: 'severe-weather', name: 'Severe Weather' }
];
