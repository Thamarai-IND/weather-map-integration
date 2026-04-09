import { useCallback, useEffect, useMemo, useState } from "react";
import MapPanel from "./components/MapPanel";
import WeatherCards from "./components/WeatherCards";
import { defaultPlaces } from "./data/defaultPlaces";
import { fetchWeatherBundle } from "./lib/openWeather";

const GOOGLE_STORAGE_KEY = "react-weather-map-google-key";
const WEATHER_STORAGE_KEY = "react-weather-map-openweather-key";

function App() {
  const [googleApiKeyInput, setGoogleApiKeyInput] = useState(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
      window.localStorage.getItem(GOOGLE_STORAGE_KEY) ||
      "",
  );
  const [weatherApiKeyInput, setWeatherApiKeyInput] = useState(
    import.meta.env.VITE_OPENWEATHER_API_KEY ||
      window.localStorage.getItem(WEATHER_STORAGE_KEY) ||
      "",
  );
  const [googleApiKey, setGoogleApiKey] = useState(googleApiKeyInput);
  const [weatherApiKey, setWeatherApiKey] = useState(weatherApiKeyInput);
  const [selectedPlace, setSelectedPlace] = useState(defaultPlaces[0]);
  const [weatherBundle, setWeatherBundle] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (googleApiKey) {
      window.localStorage.setItem(GOOGLE_STORAGE_KEY, googleApiKey);
    }
    if (weatherApiKey) {
      window.localStorage.setItem(WEATHER_STORAGE_KEY, weatherApiKey);
    }
  }, [googleApiKey, weatherApiKey]);

  const handlePlacePick = useCallback((place) => {
    setSelectedPlace(place);
  }, []);

  useEffect(() => {
    async function loadWeather() {
      if (!selectedPlace || !weatherApiKey) {
        return;
      }

      try {
        setStatus("loading");
        setError("");
        const nextWeather = await fetchWeatherBundle(selectedPlace, weatherApiKey);
        setWeatherBundle(nextWeather);
        setStatus("success");
      } catch (loadError) {
        setWeatherBundle(null);
        setStatus("error");
        setError(loadError.message || "Unable to load weather data.");
      }
    }

    loadWeather();
  }, [selectedPlace, weatherApiKey]);

  const summary = useMemo(() => {
    if (!weatherBundle?.current) {
      return {
        condition: "--",
        humidity: "--",
        temp: "--",
      };
    }

    return {
      condition: weatherBundle.current.weather?.[0]?.main || "--",
      humidity: `${weatherBundle.current.main.humidity}%`,
      temp: `${Math.round(weatherBundle.current.main.temp)}°C`,
    };
  }, [weatherBundle]);

  function saveKeys(event) {
    event.preventDefault();
    setGoogleApiKey(googleApiKeyInput.trim());
    setWeatherApiKey(weatherApiKeyInput.trim());
  }

  return (
    <div className="app-shell">
      <div className="glow glow-left" />
      <div className="glow glow-right" />

      <main className="app-container">
        <section className="hero">
          <div>
            <p className="eyebrow">React 19 Weather Map</p>
            <h1>Touch the map, discover a place, and stream weather components as horizontal cards.</h1>
            <p className="hero-copy">
              This home page combines the Google Maps JavaScript API with OpenWeather
              so each clicked city or country becomes a live weather dashboard.
            </p>
          </div>

          <div className="summary-grid">
            <article className="stat-card">
              <span>Selected place</span>
              <strong>{selectedPlace.label}</strong>
            </article>
            <article className="stat-card">
              <span>Temperature</span>
              <strong>{summary.temp}</strong>
            </article>
            <article className="stat-card">
              <span>Condition</span>
              <strong>{summary.condition}</strong>
            </article>
            <article className="stat-card">
              <span>Humidity</span>
              <strong>{summary.humidity}</strong>
            </article>
          </div>
        </section>

        <section className="workspace">
          <aside className="sidebar">
            <article className="panel">
              <div className="panel-heading">
                <div>
                  <p className="panel-kicker">API setup</p>
                  <h2>Connect your keys</h2>
                </div>
              </div>

              <form className="stack-form" onSubmit={saveKeys}>
                <label>
                  Google Maps API key
                  <input
                    onChange={(event) => setGoogleApiKeyInput(event.target.value)}
                    placeholder="Paste Google Maps key"
                    value={googleApiKeyInput}
                  />
                </label>
                <label>
                  OpenWeather API key
                  <input
                    onChange={(event) => setWeatherApiKeyInput(event.target.value)}
                    placeholder="Paste OpenWeather key"
                    value={weatherApiKeyInput}
                  />
                </label>
                <button className="primary-button" type="submit">
                  Save keys
                </button>
              </form>
              <p className="helper-copy">
                Enable the Google Maps JavaScript API and Geocoding service on the same key.
              </p>
            </article>

            <article className="panel">
              <div className="panel-heading">
                <div>
                  <p className="panel-kicker">Quick picks</p>
                  <h2>Start from a known city</h2>
                </div>
              </div>

              <div className="quick-list">
                {defaultPlaces.map((place) => (
                  <button
                    className={`quick-chip ${selectedPlace.id === place.id ? "active" : ""}`}
                    key={place.id}
                    onClick={() => setSelectedPlace(place)}
                    type="button"
                  >
                    {place.label}
                  </button>
                ))}
              </div>
            </article>

            <article className="panel">
              <div className="panel-heading">
                <div>
                  <p className="panel-kicker">Status</p>
                  <h2>Live lookup state</h2>
                </div>
              </div>
              <p className="helper-copy">
                {status === "loading"
                  ? `Loading weather for ${selectedPlace.label}...`
                  : status === "success"
                    ? `Weather loaded for ${selectedPlace.label}.`
                    : "Save your keys and click the map to begin."}
              </p>
              {error ? <p className="form-error">{error}</p> : null}
            </article>
          </aside>

          <section className="dashboard">
            <MapPanel
              googleApiKey={googleApiKey}
              onPlacePick={handlePlacePick}
              selectedPlace={selectedPlace}
            />
            <WeatherCards place={selectedPlace} weatherBundle={weatherBundle} />
          </section>
        </section>
      </main>
    </div>
  );
}

export default App;
