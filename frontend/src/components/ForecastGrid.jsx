import './ForecastGrid.css'

function ForecastGrid({ forecast, dateRange }) {
  if (!forecast || forecast.length === 0) return null

  function formatDate(date) {
    const dateObject = new Date(date)
    return dateObject.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  let title = 'Forecast (today + next 4 days)'
  if (dateRange && dateRange.startDate && dateRange.endDate) {
    title = 'Forecast (' + formatDate(dateRange.startDate) + ' – ' + formatDate(dateRange.endDate) + ')'
  }

  return (
    <div className="forecast-grid">
      <h3>{title}</h3>
      <div className="forecast-items">
        {forecast.map(function (forecastDay, index) {
          let dayIconUrl = forecastDay.icon
          if (dayIconUrl && !dayIconUrl.startsWith('http')) {
            dayIconUrl = 'https://openweathermap.org/img/wn/' + forecastDay.icon + '@2x.png'
          }
          return (
            <div key={index} className="forecast-item">
              <div className="forecast-date">{formatDate(forecastDay.date)}</div>
              <div className="forecast-icon">
                <img src={dayIconUrl} alt={forecastDay.description} />
              </div>
              <div className="forecast-temps">
                <span className="temp-max">{Math.round(forecastDay.maxTemp)}°</span>
                <span className="temp-min">{Math.round(forecastDay.minTemp)}°</span>
              </div>
              <div className="forecast-desc">{forecastDay.description}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ForecastGrid
