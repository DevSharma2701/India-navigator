const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const cities = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'cities.json'), 'utf-8'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// --- API: list all cities (used to populate the guide + the route pickers) ---
app.get('/api/cities', (req, res) => {
  res.json(cities);
});

// --- API: single city detail ---
app.get('/api/cities/:id', (req, res) => {
  const city = cities.find(c => c.id === req.params.id);
  if (!city) return res.status(404).json({ error: 'City not found' });
  res.json(city);
});

// --- API: route between two cities, proxied through OSRM's free public server ---
// Keeping this server-side avoids CORS issues and keeps the OSRM endpoint out of client code.
app.get('/api/route', async (req, res) => {
  const { from, to } = req.query;
  const fromCity = cities.find(c => c.id === from);
  const toCity = cities.find(c => c.id === to);

  if (!fromCity || !toCity) {
    return res.status(400).json({ error: 'Both "from" and "to" must be valid city ids' });
  }

  const coords = `${fromCity.lng},${fromCity.lat};${toCity.lng},${toCity.lat}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      throw new Error(`OSRM responded with ${response.status}`);
    }
    const data = await response.json();

    if (!data.routes || !data.routes.length) {
      return res.status(502).json({ error: 'No route found between these cities' });
    }

    const route = data.routes[0];
    res.json({
      from: fromCity,
      to: toCity,
      distanceKm: Math.round(route.distance / 1000),
      durationHours: +(route.duration / 3600).toFixed(1),
      geometry: route.geometry
    });
  } catch (err) {
    res.status(502).json({ error: 'Routing service unavailable. Try again in a moment.', detail: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`India Navigator running at http://localhost:${PORT}`);
});
