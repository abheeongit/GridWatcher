# GRID_WATCHER

**Global Surveillance System** — A real-time 3D globe that monitors events happening across the world.

![GridWatcher](https://img.shields.io/badge/version-1.5-brightgreen) ![React](https://img.shields.io/badge/React-19-blue) ![Three.js](https://img.shields.io/badge/Three.js-0.183-black)

## Overview

GridWatcher is a military-HUD-themed web application that renders an interactive 3D Earth and plots live data from multiple sources — flights, earthquakes, storms, wildfires, volcanic activity, conflicts, and breaking news. Click any country to pull its latest news feed. Track individual flights with projected paths and trail history. Engage satellite tracking mode for a locked-on view of any event.

## Features

- **Interactive 3D Globe** — Rotate, zoom, and click. Tactical (green wireframe) and satellite (NASA imagery) display modes.
- **Live Data Feeds** — Flights (OpenSky Network), earthquakes (USGS), natural disasters (NASA EONET), active conflict zones, and breaking news.
- **Country Intel Panel** — Click any country to view its latest news via Google News RSS with a radar-sweep loading animation.
- **Flight Tracking** — Select any aircraft to see its projected path, trail history, heading, altitude, and speed.
- **SAT Tracking** — Lock the camera onto any event or flight with a crosshair overlay and continuous follow.
- **Filter Controls** — Toggle categories on/off with HUD-style switches. Master enable/disable.
- **Real-time Stats** — Header displays live counts for aerial, meteorological, hazard, and hostile signals.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 7 |
| 3D Rendering | Three.js |
| Data Sources | OpenSky Network, USGS, NASA EONET, Google News RSS |
| Styling | Custom CSS with HUD theme variables |
| Font | JetBrains Mono |

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

The app runs at `http://localhost:5173` by default.

## Project Structure

```
src/
├── components/
│   ├── Globe/          # 3D globe with Three.js
│   ├── Header/         # Top bar with stats and clock
│   ├── FiltersPanel/   # Category toggle switches
│   ├── EventList/      # Latest intel feed sidebar
│   ├── EventPanel/     # Event detail view
│   ├── CountryPanel/   # Country news with radar loader
│   ├── GlobeControls/  # Zoom, rotate, mode switches
│   ├── Tooltip/        # Hover tooltips
│   └── LoadingScreen/  # Initial load animation
├── services/           # API fetch logic
├── hooks/              # Event state management
└── config/             # API endpoints and categories
```

## License

MIT
