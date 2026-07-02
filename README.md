# WeatherCast — Backend Server

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Get a FREE API key from openweathermap.org
#    (takes ~2 minutes — sign up, go to "API keys")

# 3. Set the key
export OWM_KEY=your_key_here       # Mac/Linux
set OWM_KEY=your_key_here          # Windows CMD

# 4. Start the server
npm start
# → http://localhost:3001
```

## API

### Current weather + 7-day forecast by city
```
GET /api/weather?city=Mumbai
GET /api/weather?city=London,GB
```

### By coordinates
```
GET /api/weather?lat=19.07&lon=72.87
```

### Response shape
```json
{
  "location": { "name": "Mumbai", "country": "IN", "lat": 19.07, "lon": 72.87 },
  "current":  { "temp": 31, "feels_like": 36, "humidity": 72, ... },
  "forecast": [ { "dt": 123456, "temp_max": 32, "temp_min": 26, ... }, ... ]
}
```

## Use with the frontend

In `weather-app-standalone.html`, change the API base to point to your server:
```js
const OWM_BASE = 'http://localhost:3001/api'; // instead of direct OWM calls
```

This keeps your API key server-side and off the browser entirely.
