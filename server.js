// ============================================================
//  Weather Forecast App — Node.js / Express Backend
//  Run: npm install && node server.js
//  Set your API key: export OWM_KEY=your_openweathermap_key
// ============================================================

const express = require('express');
const cors    = require('cors');
const fetch   = (...args) => import('node-fetch').then(({default: f}) => f(...args));

const app  = express();
const PORT = process.env.PORT || 3001;
const KEY  = process.env.OWM_KEY || 'YOUR_OPENWEATHERMAP_API_KEY';
const BASE = 'https://api.openweathermap.org/data/2.5';
const GEO  = 'https://api.openweathermap.org/geo/1.0';

app.use(cors());
app.use(express.json());

// ── Helper ──────────────────────────────────────────────────
async function owmFetch(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`OWM error ${res.status}: ${await res.text()}`);
  return res.json();
}

// ── GET /api/weather?city=Delhi  OR  ?lat=28.6&lon=77.2 ────
app.get('/api/weather', async (req, res) => {
  try {
    const { city, lat, lon } = req.query;
    let coords;

    if (city) {
      const geo = await owmFetch(
        `${GEO}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${KEY}`
      );
      if (!geo.length) return res.status(404).json({ error: 'City not found' });
      coords = { lat: geo[0].lat, lon: geo[0].lon, name: geo[0].name, country: geo[0].country };
    } else if (lat && lon) {
      const geo = await owmFetch(
        `${GEO}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${KEY}`
      );
      coords = {
        lat, lon,
        name:    geo[0]?.name    || 'Your Location',
        country: geo[0]?.country || '',
      };
    } else {
      return res.status(400).json({ error: 'Provide ?city= or ?lat=&lon=' });
    }

    // Current weather + 5-day/3h forecast in parallel
    const [current, forecast] = await Promise.all([
      owmFetch(`${BASE}/weather?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${KEY}`),
      owmFetch(`${BASE}/forecast?lat=${coords.lat}&lon=${coords.lon}&units=metric&cnt=56&appid=${KEY}`),
    ]);

    // Build daily summaries from 3-hour slots
    const dayMap = {};
    forecast.list.forEach(slot => {
      const key = new Date(slot.dt * 1000).toISOString().slice(0, 10);
      if (!dayMap[key]) dayMap[key] = { temps: [], icons: [], descs: [], humidity: [], wind: [], dt: slot.dt };
      dayMap[key].temps.push(slot.main.temp);
      dayMap[key].icons.push(slot.weather[0].icon);
      dayMap[key].descs.push(slot.weather[0].description);
      dayMap[key].humidity.push(slot.main.humidity);
      dayMap[key].wind.push(slot.wind.speed);
    });

    const days = Object.values(dayMap).slice(0, 7).map(d => ({
      dt:          d.dt,
      temp_max:    Math.round(Math.max(...d.temps)),
      temp_min:    Math.round(Math.min(...d.temps)),
      icon:        d.icons[Math.floor(d.icons.length / 2)],
      description: d.descs[Math.floor(d.descs.length / 2)],
      humidity:    Math.round(d.humidity.reduce((a, b) => a + b) / d.humidity.length),
      wind:        parseFloat((d.wind.reduce((a, b) => a + b) / d.wind.length).toFixed(1)),
    }));

    res.json({
      location: {
        name:    coords.name,
        country: coords.country,
        lat:     coords.lat,
        lon:     coords.lon,
      },
      current: {
        temp:        Math.round(current.main.temp),
        feels_like:  Math.round(current.main.feels_like),
        temp_max:    Math.round(current.main.temp_max),
        temp_min:    Math.round(current.main.temp_min),
        humidity:    current.main.humidity,
        pressure:    current.main.pressure,
        wind_speed:  current.wind.speed,
        wind_deg:    current.wind.deg,
        visibility:  current.visibility,
        description: current.weather[0].description,
        icon:        current.weather[0].icon,
        sunrise:     current.sys.sunrise,
        sunset:      current.sys.sunset,
        dt:          current.dt,
      },
      forecast: days,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () =>
  console.log(`🌤  Weather API running → http://localhost:${PORT}`)
);
