import { useState, useEffect } from 'react'
import SearchForm from './components/SearchForm'
import CurrentWeatherCard from './components/CurrentWeatherCard'
import ForecastGrid from './components/ForecastGrid'
import SavedQueriesList from './components/SavedQueriesList'
import YouTubeSection from './components/YouTubeSection'
import Footer from './components/Footer'
import { fetchQueries, fetchQueryById, deleteQuery } from './services/api'
import './App.css'

export default function App() {
  const [queries, setQueries] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => { loadQueries() }, [])

  async function loadQueries() {
    try {
      const response = await fetchQueries()
      setQueries(response.data)
      setError(null)
    } catch (error) {
      setError(error.code === 'ERR_NETWORK' ? 'Backend not running. Run: cd backend && npm run dev' : 'Could not load saved searches.')
    }
  }

  function onSearchSuccess(newQuery) {
    loadQueries()
    if (newQuery && newQuery._id) setSelected(newQuery)
  }

  async function onSelect(queryId) {
    try {
      const response = await fetchQueryById(queryId)
      setSelected(response.data)
    } catch (error) {
      setError('Could not load that search.')
    }
  }

  async function onDelete(queryId) {
    if (!confirm('Delete this search?')) return
    try {
      await deleteQuery(queryId)
      await loadQueries()
      if (selected && selected._id === queryId) setSelected(null)
    } catch (error) {
      setError('Could not delete.')
    }
  }

  const selectedQuery = selected
  const weatherSnapshot = selectedQuery && selectedQuery.weatherSnapshot
  const rangeSummary = weatherSnapshot && weatherSnapshot.rangeSummary
  const youtubeVideos = selectedQuery && selectedQuery.extra && selectedQuery.extra.youtubeVideos

  return (
    <div className="app">
      <header className="app-header">
        <h1>Weather App</h1>
        <p>Search by city, zip, landmark, or coordinates</p>
      </header>
      <main className="app-main">
        {error && <div className="error-banner" onClick={() => setError(null)}>{error} <span>×</span></div>}
        <SearchForm onSuccess={onSearchSuccess} onError={setError} loading={loading} setLoading={setLoading} />
        {selectedQuery && (
          <div className="selected-query-section">
            <div className="query-header">
              <div>
                <h2>{selectedQuery.resolvedLocation.name}, {selectedQuery.resolvedLocation.country}</h2>
                {selectedQuery.inputType === 'coords' && selectedQuery.inputLocationText && <p className="query-coords-note">Nearest to your position ({selectedQuery.inputLocationText})</p>}
              </div>
              <button onClick={() => setSelected(null)} className="close-btn">×</button>
            </div>
            <CurrentWeatherCard weather={weatherSnapshot.current} />
            <ForecastGrid forecast={weatherSnapshot.forecastDaily} dateRange={selectedQuery.dateRange} />
            {rangeSummary && (
              <div className="range-summary">
                <h3>Date Range Summary</h3>
                {rangeSummary.notes ? <p>{rangeSummary.notes}</p> : <div className="summary-stats"><div>Min: {rangeSummary.minTemp}°C</div><div>Max: {rangeSummary.maxTemp}°C</div><div>Avg: {rangeSummary.avgTemp}°C</div></div>}
              </div>
            )}
            {youtubeVideos && youtubeVideos.length > 0 && <YouTubeSection videos={youtubeVideos} />}
          </div>
        )}
        <SavedQueriesList queries={queries} onSelect={onSelect} onDelete={onDelete} selectedId={selectedQuery?._id} />
      </main>
      <Footer />
    </div>
  )
}
