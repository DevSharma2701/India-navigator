# Bharat Atlas — India Route Planner & Travel Guide

A small full-stack website: a Node.js/Express backend, an interactive Leaflet/OpenStreetMap frontend, and a hand-written travel guide covering 29 cities across every region of India (North, South, East, West, Central, Northeast, and the Andaman Islands).

## Features

- **Route planning** — pick any two cities and get driving distance + time, with the route drawn on the map. Routing is powered by the free [OSRM](https://project-osrm.org/) demo server, proxied through the Node backend.
- **Travel guide** — a filterable directory of cities with a tagline, description, top attractions, and best season to visit. Click a city (or a map marker) to open its entry.
- **One map, both features** — select a city in the guide and set it as your route's origin or destination directly from its detail panel.

## Requirements

- [Node.js](https://nodejs.org/) version **18 or later** (the server uses the built-in `fetch` API).

## Setup

```bash
cd india-navigator
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

To use a different port:

```bash
PORT=8080 npm start
```

## Project structure

```
india-navigator/
├── server.js            # Express server: static files + /api routes
├── package.json
├── data/
│   └── cities.json      # The 29-city travel guide dataset
└── public/
    ├── index.html
    ├── css/style.css
    └── js/app.js         # Map, guide list, and route planner logic
```

## API

- `GET /api/cities` — all cities in the guide
- `GET /api/cities/:id` — a single city's detail
- `GET /api/route?from=<cityId>&to=<cityId>` — driving distance, duration, and route geometry between two cities

## Notes

- The route planner needs internet access, since it calls the public OSRM routing server (`router.project-osrm.org`) and OpenStreetMap's tile servers for the map itself. Both are free and don't require an API key.
- To add more cities, add entries to `data/cities.json` — no code changes required, the frontend builds its lists from that file automatically.
