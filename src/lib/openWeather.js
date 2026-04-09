const WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";

async function fetchFromOpenWeather(url, fallbackMessage) {
  const response = await fetch(url);

  if (!response.ok) {
    let message = fallbackMessage;

    try {
      const payload = await response.json();
      message = payload.message || fallbackMessage;
    } catch {
      message = fallbackMessage;
    }

    throw new Error(message);
  }

  return response.json();
}

export async function fetchWeatherBundle(place, apiKey) {
  if (!apiKey) {
    throw new Error("Add an OpenWeather API key before requesting weather data.");
  }

  const currentUrl = `${WEATHER_BASE_URL}/weather?lat=${place.lat}&lon=${place.lon}&appid=${apiKey}&units=metric`;
  const forecastUrl = `${WEATHER_BASE_URL}/forecast?lat=${place.lat}&lon=${place.lon}&appid=${apiKey}&units=metric`;

  const [current, forecast] = await Promise.all([
    fetchFromOpenWeather(currentUrl, `Unable to load weather for ${place.label}.`),
    fetchFromOpenWeather(forecastUrl, `Unable to load forecast for ${place.label}.`),
  ]);

  return { current, forecast };
}
