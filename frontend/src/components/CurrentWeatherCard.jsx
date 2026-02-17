import './CurrentWeatherCard.css'

function CurrentWeatherCard({ weather }) {
  if (!weather) return null

  let iconUrl = weather.icon
  if (iconUrl && !iconUrl.startsWith('http')) {
    iconUrl = 'https://openweathermap.org/img/wn/' + weather.icon + '@2x.png'
  }

  return (
    <div className="current-weather-card">
      <div className="weather-main">
        <div className="weather-icon">
          <img src={iconUrl} alt={weather.condition} />
        </div>
        <div className="weather-temp">
          <div className="temp-value">{Math.round(weather.temp)}°C</div>
          <div className="temp-feels">Feels like {Math.round(weather.feelsLike)}°C</div>
        </div>
      </div>
      <div className="weather-details">
        <div className="detail-item">
          <span className="detail-label">Condition</span>
          <span className="detail-value">{weather.description}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Humidity</span>
          <span className="detail-value">{weather.humidity}%</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Wind</span>
          <span className="detail-value">{weather.windSpeed} m/s</span>
        </div>
      </div>
    </div>
  )
}

export default CurrentWeatherCard
