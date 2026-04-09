function formatTemperature(value) {
  return `${Math.round(Number(value))}°C`;
}

function formatTime(timestamp, timezoneOffsetSeconds = 0) {
  const adjustedDate = new Date((timestamp + timezoneOffsetSeconds) * 1000);

  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(adjustedDate);
}

function WeatherCards({ place, weatherBundle }) {
  if (!place || !weatherBundle?.current) {
    return (
      <article className="panel cards-panel">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Weather components</p>
            <h2>Horizontal cards appear after you pick a place</h2>
          </div>
        </div>
        <p className="helper-copy">
          Click any city or country on the map to load live weather components.
        </p>
      </article>
    );
  }

  const { current, forecast } = weatherBundle;
  const nextForecast = forecast?.list?.[0];
  const cards = [
    {
      id: "temperature",
      label: "Temperature",
      value: formatTemperature(current.main.temp),
      note: `Feels like ${formatTemperature(current.main.feels_like)}`,
    },
    {
      id: "condition",
      label: "Condition",
      value: current.weather?.[0]?.main || "Unknown",
      note: current.weather?.[0]?.description || "No description",
    },
    {
      id: "humidity",
      label: "Humidity",
      value: `${current.main.humidity}%`,
      note: "Current atmospheric moisture",
    },
    {
      id: "wind",
      label: "Wind Speed",
      value: `${current.wind.speed} m/s`,
      note: "Measured near surface level",
    },
    {
      id: "pressure",
      label: "Pressure",
      value: `${current.main.pressure} hPa`,
      note: "Sea-level normalized pressure",
    },
    {
      id: "visibility",
      label: "Visibility",
      value: `${current.visibility / 1000} km`,
      note: "Horizontal visibility range",
    },
    {
      id: "sunrise",
      label: "Sunrise",
      value: formatTime(current.sys.sunrise, current.timezone),
      note: "Local sunrise estimate from API",
    },
    {
      id: "forecast",
      label: "Next Forecast",
      value: nextForecast ? formatTemperature(nextForecast.main.temp) : "--",
      note: nextForecast?.weather?.[0]?.description || "Forecast unavailable",
    },
  ];

  return (
    <article className="panel cards-panel">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">Weather components</p>
          <h2>{place.label}</h2>
        </div>
      </div>

      <div className="cards-row">
        {cards.map((card) => (
          <article className="weather-card" key={card.id}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <p>{card.note}</p>
          </article>
        ))}
      </div>
    </article>
  );
}

export default WeatherCards;
