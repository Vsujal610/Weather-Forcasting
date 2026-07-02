import { useState, useEffect, useCallback, useRef } from "react";

// ─── CONFIG ────────────────────────────────────────────────────────────────
// FREE key from openweathermap.org — replace with your own
const OWM_KEY  = "YOUR_API_KEY_HERE"; // ← paste your free OWM key here
const OWM_BASE = "https://api.openweathermap.org/data/2.5";
const OWM_GEO  = "https://api.openweathermap.org/geo/1.0";

// ─── WEATHER CONDITION → THEME ─────────────────────────────────────────────
function getTheme(icon = "01d") {
  const code = icon.slice(0, 2);
  const isNight = icon.endsWith("n");
  const themes = {
    "01": isNight
      ? { bg: "from-[#0f0c29] via-[#1a1535] to-[#24243e]", accent: "#a78bfa", card: "rgba(255,255,255,0.06)", label: "Clear Night" }
      : { bg: "from-[#1a6eb5] via-[#2980d4] to-[#56b4e0]",  accent: "#ffd700", card: "rgba(255,255,255,0.12)", label: "Sunny" },
    "02": isNight
      ? { bg: "from-[#141e30] via-[#243b55] to-[#2c3e50]",  accent: "#93c5fd", card: "rgba(255,255,255,0.07)", label: "Partly Cloudy Night" }
      : { bg: "from-[#2980b9] via-[#6dd5fa] to-[#ffffff]",  accent: "#1e3a5f", card: "rgba(255,255,255,0.14)", label: "Partly Cloudy" },
    "03": { bg: "from-[#373b44] via-[#4286f4] to-[#7db0e8]", accent: "#e2e8f0", card: "rgba(255,255,255,0.09)", label: "Cloudy" },
    "04": { bg: "from-[#2c3e50] via-[#3d4f63] to-[#4f6070]", accent: "#cbd5e1", card: "rgba(255,255,255,0.08)", label: "Overcast" },
    "09": { bg: "from-[#0f2027] via-[#203a43] to-[#2c5364]", accent: "#7dd3fc", card: "rgba(255,255,255,0.07)", label: "Drizzle" },
    "10": { bg: "from-[#1a1a2e] via-[#16213e] to-[#0f3460]", accent: "#38bdf8", card: "rgba(255,255,255,0.07)", label: "Rain" },
    "11": { bg: "from-[#0f0c29] via-[#302b63] to-[#24243e]", accent: "#facc15", card: "rgba(255,255,255,0.07)", label: "Thunderstorm" },
    "13": { bg: "from-[#e0eafc] via-[#cfdef3] to-[#dce7f8]", accent: "#1e3a8a", card: "rgba(30,58,138,0.08)",   label: "Snow" },
    "50": { bg: "from-[#3d4e5c] via-[#536878] to-[#637d8b]", accent: "#e2e8f0", card: "rgba(255,255,255,0.07)", label: "Fog" },
  };
  return themes[code] || themes["01"];
}

// ─── ANIMATED SVG WEATHER ICONS ────────────────────────────────────────────
function WeatherIcon({ icon, size = 80 }) {
  const code = icon?.slice(0, 2) || "01";
  const isNight = icon?.endsWith("n");
  const s = size;

  if (code === "01" && !isNight) return ( // Sun
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="16" fill="#ffd700" style={{filter:"drop-shadow(0 0 12px #ffd700aa)"}}>
        <animateTransform attributeName="transform" type="scale" values="1;1.07;1" dur="3s" repeatCount="indefinite" additive="sum"/>
      </circle>
      {[0,45,90,135,180,225,270,315].map((deg,i) => (
        <line key={i} x1="40" y1="19" x2="40" y2="12" stroke="#ffd700" strokeWidth="2.5" strokeLinecap="round"
          transform={`rotate(${deg} 40 40)`} opacity="0.85">
          <animateTransform attributeName="transform" type="rotate" from={`${deg} 40 40`} to={`${deg+360} 40 40`} dur="18s" repeatCount="indefinite"/>
        </line>
      ))}
    </svg>
  );

  if (code === "01" && isNight) return ( // Moon
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <path d="M45 20a20 20 0 1 0 0 40 16 16 0 1 1 0-40z" fill="#a78bfa" style={{filter:"drop-shadow(0 0 10px #a78bfa88)"}}>
        <animateTransform attributeName="transform" type="translate" values="0,0;0,-2;0,0" dur="4s" repeatCount="indefinite"/>
      </path>
      {[[18,18],[60,22],[65,55],[20,58],[55,12]].map(([cx,cy],i)=>(
        <circle key={i} cx={cx} cy={cy} r="1.5" fill="white" opacity={0.5+i*0.1}>
          <animate attributeName="opacity" values={`${0.3+i*0.1};0.9;${0.3+i*0.1}`} dur={`${2+i*0.7}s`} repeatCount="indefinite"/>
        </circle>
      ))}
    </svg>
  );

  if (code === "02" || code === "03" || code === "04") return ( // Clouds
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      {code === "02" && !isNight && <circle cx="26" cy="33" r="11" fill="#fbbf24" opacity="0.9"/>}
      {code === "02" && isNight && <path d="M22 28a10 10 0 1 0 0 17 8 8 0 1 1 0-17z" fill="#c4b5fd" opacity="0.9"/>}
      <ellipse cx="44" cy="46" rx="22" ry="14" fill="white" opacity="0.9"/>
      <ellipse cx="44" cy="46" rx="22" ry="14" fill="#e2e8f0"/>
      <ellipse cx="32" cy="50" rx="15" ry="10" fill="#f1f5f9"/>
      <ellipse cx="55" cy="50" rx="14" ry="10" fill="#f1f5f9"/>
      <ellipse cx="44" cy="40" rx="16" ry="12" fill="white"/>
      <animateTransform attributeName="transform" type="translate" values="0,0;3,0;0,0" dur="5s" repeatCount="indefinite" additive="sum"/>
    </svg>
  );

  if (code === "09" || code === "10") return ( // Rain
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <ellipse cx="40" cy="32" rx="22" ry="14" fill="#94a3b8"/>
      <ellipse cx="28" cy="36" rx="15" ry="10" fill="#cbd5e1"/>
      <ellipse cx="52" cy="36" rx="14" ry="10" fill="#cbd5e1"/>
      <ellipse cx="40" cy="28" rx="16" ry="12" fill="#b0bec5"/>
      {[[30,52],[40,56],[50,52],[35,62],[45,66]].map(([x,y],i)=>(
        <line key={i} x1={x} y1={y} x2={x-3} y2={y+8} stroke="#38bdf8" strokeWidth="2" strokeLinecap="round">
          <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={`${i*0.25}s`} repeatCount="indefinite"/>
          <animateTransform attributeName="transform" type="translate" values="0,0;0,6;0,6" dur="1.2s" begin={`${i*0.25}s`} repeatCount="indefinite"/>
        </line>
      ))}
    </svg>
  );

  if (code === "11") return ( // Storm
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <ellipse cx="40" cy="28" rx="22" ry="14" fill="#475569"/>
      <ellipse cx="28" cy="32" rx="15" ry="10" fill="#334155"/>
      <ellipse cx="52" cy="32" rx="14" ry="10" fill="#334155"/>
      <ellipse cx="40" cy="24" rx="16" ry="12" fill="#3f4f5e"/>
      <polygon points="44,40 36,55 41,55 37,68 52,48 45,48" fill="#facc15" style={{filter:"drop-shadow(0 0 6px #facc15)"}}>
        <animate attributeName="opacity" values="1;0.3;1;0.5;1" dur="1.8s" repeatCount="indefinite"/>
      </polygon>
    </svg>
  );

  if (code === "13") return ( // Snow
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <ellipse cx="40" cy="30" rx="22" ry="14" fill="#e2e8f0"/>
      <ellipse cx="28" cy="34" rx="15" ry="10" fill="#f1f5f9"/>
      <ellipse cx="52" cy="34" rx="14" ry="10" fill="#f1f5f9"/>
      <ellipse cx="40" cy="26" rx="16" ry="12" fill="white"/>
      {[[28,50],[40,54],[52,50],[34,62],[46,64]].map(([x,y],i)=>(
        <text key={i} x={x} y={y} fontSize="10" fill="#93c5fd" textAnchor="middle">❄</text>
      )).map((el,i)=><g key={i}>{el}<animateTransform attributeName="transform" type="translate" values="0,0;0,8;0,8" dur="2s" begin={`${i*0.4}s`} repeatCount="indefinite"/></g>}
    </svg>
  );

  if (code === "50") return ( // Fog
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      {[30,40,50,60].map((y,i)=>(
        <rect key={i} x="8" y={y} width="64" height="5" rx="2.5" fill="#94a3b8" opacity={0.5-i*0.08}>
          <animate attributeName="x" values="8;14;8" dur={`${3+i*0.5}s`} repeatCount="indefinite"/>
          <animate attributeName="opacity" values={`${0.5-i*0.08};${0.3-i*0.04};${0.5-i*0.08}`} dur={`${3+i*0.5}s`} repeatCount="indefinite"/>
        </rect>
      ))}
    </svg>
  );

  return ( // Default sun
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="16" fill="#ffd700"/>
    </svg>
  );
}

// ─── WIND DIRECTION ────────────────────────────────────────────────────────
function windDir(deg) {
  const dirs = ["N","NE","E","SE","S","SW","W","NW"];
  return dirs[Math.round(deg / 45) % 8];
}

// ─── FORMAT HELPERS ────────────────────────────────────────────────────────
function fmtTime(unix) {
  return new Date(unix * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function fmtDay(unix, short = false) {
  return new Date(unix * 1000).toLocaleDateString([], { weekday: short ? "short" : "long" });
}
function fmtDate(unix) {
  return new Date(unix * 1000).toLocaleDateString([], { month: "short", day: "numeric" });
}
function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

// ─── LOADING SCREEN ────────────────────────────────────────────────────────
function LoadingScreen({ message = "Fetching weather…" }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center z-50"
      style={{ background: "linear-gradient(135deg, #1a1535, #0f3460)" }}>
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-full border-4 border-white/10 border-t-white/80 animate-spin"/>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl">🌤</span>
        </div>
      </div>
      <p className="text-white/80 text-lg font-light tracking-wide animate-pulse">{message}</p>
      <div className="mt-6 flex gap-2">
        {[0,1,2].map(i => (
          <div key={i} className="w-2 h-2 rounded-full bg-white/50"
            style={{ animation: `bounce 1.2s ease-in-out ${i*0.2}s infinite` }}/>
        ))}
      </div>
      <style>{`@keyframes bounce{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-8px);opacity:1}}`}</style>
    </div>
  );
}

// ─── STAT PILL ─────────────────────────────────────────────────────────────
function StatPill({ icon, label, value, cardBg }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl backdrop-blur-sm transition-transform hover:scale-105"
      style={{ background: cardBg, border: "1px solid rgba(255,255,255,0.1)" }}>
      <span className="text-xl">{icon}</span>
      <span className="text-white/50 text-xs font-medium uppercase tracking-wider">{label}</span>
      <span className="text-white font-semibold text-sm">{value}</span>
    </div>
  );
}

// ─── FORECAST CARD ─────────────────────────────────────────────────────────
function ForecastCard({ day, isToday, cardBg, accent }) {
  return (
    <div className={`flex flex-col items-center gap-2 px-3 py-4 rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:-translate-y-1 cursor-default`}
      style={{
        background: isToday ? `${accent}22` : cardBg,
        border: `1px solid ${isToday ? accent + "66" : "rgba(255,255,255,0.1)"}`,
        boxShadow: isToday ? `0 0 20px ${accent}33` : "none",
      }}>
      <span className="text-white/70 text-xs font-semibold uppercase tracking-wider">
        {isToday ? "Today" : fmtDay(day.dt, true)}
      </span>
      <span className="text-white/50 text-xs">{fmtDate(day.dt)}</span>
      <div className="my-1"><WeatherIcon icon={day.icon} size={42}/></div>
      <span className="text-white text-xs font-medium text-center leading-tight capitalize">
        {capitalize(day.description)}
      </span>
      <div className="flex gap-2 items-center mt-1">
        <span className="text-white font-bold text-sm">{day.temp_max}°</span>
        <span className="text-white/40 text-xs">/</span>
        <span className="text-white/60 text-sm">{day.temp_min}°</span>
      </div>
      <div className="flex gap-2 text-xs text-white/40 mt-1">
        <span>💧 {day.humidity}%</span>
        <span>💨 {day.wind} m/s</span>
      </div>
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────
export default function WeatherApp() {
  const [data,         setData]         = useState(null);
  const [loading,      setLoading]      = useState(false);
  const [initLoading,  setInitLoading]  = useState(true);
  const [error,        setError]        = useState(null);
  const [query,        setQuery]        = useState("");
  const [lastUpdated,  setLastUpdated]  = useState(null);
  const [unit,         setUnit]         = useState("C"); // C or F
  const [searchFocus,  setSearchFocus]  = useState(false);
  const [countdown,    setCountdown]    = useState(60);
  const inputRef    = useRef(null);
  const intervalRef = useRef(null);
  const timerRef    = useRef(null);

  const toDisplay = (c) => unit === "C" ? `${c}°C` : `${Math.round(c * 9/5 + 32)}°F`;
  const toNum     = (c) => unit === "C" ? c : Math.round(c * 9/5 + 32);

  // ── Fetch weather ────────────────────────────────────────
  const fetchWeather = useCallback(async (cityOrCoords, silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      let url;
      if (typeof cityOrCoords === "string") {
        // Geocode first
        const geoRes = await fetch(
          `${OWM_GEO}/direct?q=${encodeURIComponent(cityOrCoords)}&limit=1&appid=${OWM_KEY}`
        );
        const geo = await geoRes.json();
        if (!geo.length) throw new Error(`City "${cityOrCoords}" not found.`);
        url = `${OWM_BASE}/weather?lat=${geo[0].lat}&lon=${geo[0].lon}&units=metric&appid=${OWM_KEY}`;
        const forecastUrl = `${OWM_BASE}/forecast?lat=${geo[0].lat}&lon=${geo[0].lon}&units=metric&cnt=56&appid=${OWM_KEY}`;
        const [curRes, fcRes] = await Promise.all([fetch(url), fetch(forecastUrl)]);
        if (!curRes.ok) throw new Error("Weather fetch failed. Check your API key.");
        const cur = await curRes.json();
        const fc  = await fcRes.json();
        setData(buildData(cur, fc, { name: geo[0].name, country: geo[0].country }));
      } else {
        const { lat, lon } = cityOrCoords;
        const [curRes, fcRes, geoRes] = await Promise.all([
          fetch(`${OWM_BASE}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OWM_KEY}`),
          fetch(`${OWM_BASE}/forecast?lat=${lat}&lon=${lon}&units=metric&cnt=56&appid=${OWM_KEY}`),
          fetch(`${OWM_GEO}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${OWM_KEY}`),
        ]);
        if (!curRes.ok) throw new Error("Weather fetch failed. Check your API key.");
        const [cur, fc, geo] = await Promise.all([curRes.json(), fcRes.json(), geoRes.json()]);
        setData(buildData(cur, fc, { name: geo[0]?.name || "Your Location", country: geo[0]?.country || "" }));
      }
      setLastUpdated(new Date());
      setCountdown(60);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setInitLoading(false);
    }
  }, []);

  function buildData(cur, fc, loc) {
    const dayMap = {};
    fc.list.forEach(slot => {
      const key = new Date(slot.dt * 1000).toISOString().slice(0, 10);
      if (!dayMap[key]) dayMap[key] = { temps: [], icons: [], descs: [], humidity: [], wind: [], dt: slot.dt };
      dayMap[key].temps.push(slot.main.temp);
      dayMap[key].icons.push(slot.weather[0].icon);
      dayMap[key].descs.push(slot.weather[0].description);
      dayMap[key].humidity.push(slot.main.humidity);
      dayMap[key].wind.push(slot.wind.speed);
    });
    const forecast = Object.values(dayMap).slice(0, 7).map(d => ({
      dt:          d.dt,
      temp_max:    Math.round(Math.max(...d.temps)),
      temp_min:    Math.round(Math.min(...d.temps)),
      icon:        d.icons[Math.floor(d.icons.length / 2)],
      description: d.descs[Math.floor(d.descs.length / 2)],
      humidity:    Math.round(d.humidity.reduce((a,b)=>a+b)/d.humidity.length),
      wind:        parseFloat((d.wind.reduce((a,b)=>a+b)/d.wind.length).toFixed(1)),
    }));
    return {
      location: loc,
      current: {
        temp:        Math.round(cur.main.temp),
        feels_like:  Math.round(cur.main.feels_like),
        temp_max:    Math.round(cur.main.temp_max),
        temp_min:    Math.round(cur.main.temp_min),
        humidity:    cur.main.humidity,
        pressure:    cur.main.pressure,
        wind_speed:  cur.wind.speed,
        wind_deg:    cur.wind.deg,
        visibility:  cur.visibility,
        description: cur.weather[0].description,
        icon:        cur.weather[0].icon,
        sunrise:     cur.sys.sunrise,
        sunset:      cur.sys.sunset,
        dt:          cur.dt,
      },
      forecast,
    };
  }

  // ── On mount: geolocation or default ──────────────────────
  useEffect(() => {
    if (OWM_KEY === "YOUR_API_KEY_HERE") {
      setInitLoading(false);
      setError("👋 Add your free OpenWeatherMap API key at the top of the file (OWM_KEY) to get started.");
      return;
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => fetchWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        _   => fetchWeather("London")
      );
    } else {
      fetchWeather("London");
    }
  }, [fetchWeather]);

  // ── Auto-refresh every 60 seconds ─────────────────────────
  useEffect(() => {
    if (!data || OWM_KEY === "YOUR_API_KEY_HERE") return;
    clearInterval(intervalRef.current);
    clearInterval(timerRef.current);
    const coords = typeof data._coords === "object" ? data._coords : null;
    intervalRef.current = setInterval(() => {
      fetchWeather(coords || data.location.name, true);
    }, 60_000);
    timerRef.current = setInterval(() => {
      setCountdown(c => (c <= 1 ? 60 : c - 1));
    }, 1_000);
    return () => { clearInterval(intervalRef.current); clearInterval(timerRef.current); };
  }, [data, fetchWeather]);

  // ── Search submit ──────────────────────────────────────────
  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (q) { fetchWeather(q); setQuery(""); inputRef.current?.blur(); }
  }

  const theme = data ? getTheme(data.current.icon) : getTheme("01d");
  const c = data?.current;
  const today = data?.forecast?.[0];

  if (initLoading) return <LoadingScreen message="Detecting your location…"/>;

  return (
    <div className="min-h-screen text-white relative overflow-x-hidden"
      style={{ background: `linear-gradient(160deg, ${theme.bg.replace("from-","").replace(" via-"," ").replace(" to-","")})` }}>

      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: theme.accent }}/>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: theme.accent }}/>
      </div>

      {/* Loading overlay (silent refresh) */}
      {loading && data && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md text-sm font-medium"
          style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.15)" }}>
          <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
          Updating…
        </div>
      )}

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-8 space-y-6">

        {/* ── HEADER ── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">WeatherCast</h1>
            <p className="text-white/40 text-xs mt-0.5">Full forecast · Live updates</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Unit toggle */}
            <button onClick={() => setUnit(u => u === "C" ? "F" : "C")}
              className="px-3 py-1.5 rounded-full text-sm font-semibold transition-all"
              style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}>
              °{unit === "C" ? "C → °F" : "F → °C"}
            </button>
            {/* Geolocation */}
            <button onClick={() => navigator.geolocation?.getCurrentPosition(p => fetchWeather({ lat: p.coords.latitude, lon: p.coords.longitude }))}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
              title="Use my location"
              style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}>
              📍
            </button>
          </div>
        </div>

        {/* ── SEARCH ── */}
        <form onSubmit={handleSearch} className="relative">
          <div className={`flex items-center rounded-2xl overflow-hidden transition-all duration-300 ${searchFocus ? "ring-2" : ""}`}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: `1px solid rgba(255,255,255,${searchFocus ? "0.35" : "0.15"})`,
              ringColor: theme.accent,
            }}>
            <span className="pl-4 text-white/40 text-lg">🔍</span>
            <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
              onFocus={() => setSearchFocus(true)} onBlur={() => setSearchFocus(false)}
              placeholder="Search city… e.g. Tokyo, Mumbai, Paris"
              className="flex-1 bg-transparent px-3 py-3.5 text-white placeholder-white/30 text-sm outline-none"/>
            <button type="submit" disabled={!query.trim()}
              className="m-1.5 px-5 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105"
              style={{ background: theme.accent, color: "#000" }}>
              Search
            </button>
          </div>
        </form>

        {/* ── ERROR STATE ── */}
        {error && (
          <div className="rounded-2xl p-5 text-center backdrop-blur-sm"
            style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
            <p className="text-red-300 text-sm leading-relaxed">{error}</p>
            {error.includes("API key") && (
              <p className="text-white/50 text-xs mt-2">
                Get a free key at <span className="underline">openweathermap.org</span> → paste into OWM_KEY at top of file
              </p>
            )}
          </div>
        )}

        {/* ── MAIN CONTENT ── */}
        {data && (
          <>
            {/* ── CURRENT WEATHER HERO ── */}
            <div className="rounded-3xl p-6 backdrop-blur-md relative overflow-hidden"
              style={{ background: theme.card, border: "1px solid rgba(255,255,255,0.15)" }}>
              {/* Subtle watermark */}
              <div className="absolute -right-8 -top-8 opacity-5 text-[10rem] pointer-events-none select-none">
                {c.icon.slice(0,2) === "01" ? "☀️" : c.icon.slice(0,2) === "10" ? "🌧" : "🌤"}
              </div>

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                {/* Left: location + temp */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white/50 text-sm">📍</span>
                    <h2 className="text-xl font-bold tracking-tight">
                      {data.location.name}
                      {data.location.country && <span className="text-white/50 font-normal">, {data.location.country}</span>}
                    </h2>
                  </div>
                  <p className="text-white/40 text-xs mb-4">
                    {new Date().toLocaleDateString([], { weekday:"long", year:"numeric", month:"long", day:"numeric" })}
                  </p>

                  <div className="flex items-end gap-3">
                    <span className="text-8xl font-thin tracking-tighter leading-none" style={{ color: "#fff" }}>
                      {toNum(c.temp)}°
                    </span>
                    <div className="mb-3">
                      <div className="text-white/50 text-sm font-medium capitalize mb-1">{capitalize(c.description)}</div>
                      <div className="text-white/40 text-xs">
                        H: {toNum(c.temp_max)}° · L: {toNum(c.temp_min)}°
                      </div>
                      <div className="text-white/40 text-xs mt-0.5">
                        Feels like {toNum(c.feels_like)}°
                      </div>
                    </div>
                  </div>
                </div>

                {/* Center: animated icon */}
                <div className="flex flex-col items-center gap-2">
                  <WeatherIcon icon={c.icon} size={100}/>
                  <span className="text-white/40 text-xs font-medium">{theme.label}</span>
                </div>

                {/* Right: sunrise / sunset */}
                <div className="flex flex-col gap-4 items-end">
                  <div className="text-right">
                    <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Sunrise</div>
                    <div className="text-white font-semibold text-lg">🌅 {fmtTime(c.sunrise)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Sunset</div>
                    <div className="text-white font-semibold text-lg">🌇 {fmtTime(c.sunset)}</div>
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-6">
                <StatPill icon="💧" label="Humidity"    value={`${c.humidity}%`}                  cardBg={theme.card}/>
                <StatPill icon="💨" label="Wind"        value={`${c.wind_speed} m/s ${windDir(c.wind_deg)}`} cardBg={theme.card}/>
                <StatPill icon="🔽" label="Pressure"    value={`${c.pressure} hPa`}               cardBg={theme.card}/>
                <StatPill icon="👁" label="Visibility"  value={`${(c.visibility/1000).toFixed(1)} km`} cardBg={theme.card}/>
                <StatPill icon="🌡" label="Feels Like"  value={`${toNum(c.feels_like)}°`}         cardBg={theme.card}/>
                <StatPill icon="↕" label="H / L"       value={`${toNum(c.temp_max)}° / ${toNum(c.temp_min)}°`} cardBg={theme.card}/>
              </div>

              {/* Last updated + countdown */}
              <div className="mt-4 flex items-center justify-between text-white/30 text-xs">
                <span>Updated {lastUpdated?.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit", second:"2-digit" })}</span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"/>
                  <span>Refreshes in {countdown}s</span>
                </div>
              </div>
            </div>

            {/* ── 7-DAY FORECAST ── */}
            <div className="rounded-3xl p-6 backdrop-blur-md"
              style={{ background: theme.card, border: "1px solid rgba(255,255,255,0.1)" }}>
              <div className="flex items-center gap-2 mb-5">
                <span className="text-white/50">📅</span>
                <h3 className="text-white font-semibold tracking-tight">7-Day Forecast</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                {data.forecast.map((day, i) => (
                  <ForecastCard key={day.dt} day={day} isToday={i === 0}
                    cardBg={theme.card} accent={theme.accent}/>
                ))}
              </div>
            </div>

            {/* ── TEMPERATURE BAR CHART ── */}
            <div className="rounded-3xl p-6 backdrop-blur-md"
              style={{ background: theme.card, border: "1px solid rgba(255,255,255,0.1)" }}>
              <div className="flex items-center gap-2 mb-5">
                <span className="text-white/50">📊</span>
                <h3 className="text-white font-semibold tracking-tight">Temperature Trend</h3>
                <span className="ml-auto text-white/30 text-xs">Weekly high / low</span>
              </div>
              <div className="flex items-end gap-3 h-28">
                {data.forecast.map((day, i) => {
                  const allMaxes = data.forecast.map(d => d.temp_max);
                  const allMins  = data.forecast.map(d => d.temp_min);
                  const globalMax = Math.max(...allMaxes);
                  const globalMin = Math.min(...allMins);
                  const range     = globalMax - globalMin || 1;
                  const highPct   = ((day.temp_max - globalMin) / range) * 80 + 10;
                  const lowPct    = ((day.temp_min - globalMin) / range) * 80 + 10;
                  return (
                    <div key={day.dt} className="flex-1 flex flex-col items-center gap-1 group">
                      <div className="w-full flex flex-col items-center gap-0.5 relative" style={{ height: "96px" }}>
                        {/* High bar */}
                        <div className="absolute bottom-0 w-full rounded-t-lg transition-all duration-700"
                          style={{
                            height: `${highPct}%`,
                            background: `linear-gradient(to top, ${theme.accent}99, ${theme.accent})`,
                            boxShadow: `0 0 8px ${theme.accent}66`,
                          }}/>
                        {/* Low fill (overlay bottom portion) */}
                        <div className="absolute bottom-0 w-full rounded-t-lg"
                          style={{
                            height: `${lowPct}%`,
                            background: "rgba(255,255,255,0.08)",
                          }}/>
                        {/* High label */}
                        <span className="absolute -top-5 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                          {toNum(day.temp_max)}°
                        </span>
                      </div>
                      <span className="text-white/40 text-xs font-medium">
                        {i === 0 ? "Today" : fmtDay(day.dt, true)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ── FOOTER ── */}
        <p className="text-center text-white/20 text-xs pb-4">
          Powered by OpenWeatherMap · Updates every 60s · WeatherCast
        </p>
      </div>

      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Inter', system-ui, sans-serif; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 3px; }
      `}</style>
    </div>
  );
}
