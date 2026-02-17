import { useState } from 'react'
import { createQuery } from '../services/api'
import './SearchForm.css'

function getErrorMessage(error) {
  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') return 'Cannot reach server.'
  const serverMessage = error.response && error.response.data && error.response.data.error && error.response.data.error.message
  return serverMessage || 'Something went wrong.'
}

export default function SearchForm({ onSuccess, onError, loading, setLoading }) {
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [notes, setNotes] = useState('')

  async function submitQuery(formData) {
    setLoading(true)
    try {
      const response = await createQuery(formData)
      const createdQuery = response.data || response
      onSuccess(createdQuery)
      setLocation('')
      setStartDate('')
      setEndDate('')
      setNotes('')
    } catch (error) {
      onError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!location.trim()) { onError('Enter a location'); return }
    const formData = { inputLocationText: location.trim(), notes: notes.trim() || '' }
    if (startDate && endDate) formData.dateRange = { startDate, endDate }
    submitQuery(formData)
  }

  function handleUseLocation() {
    if (!navigator.geolocation) { onError('Location not supported'); return }
    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const formData = { inputLocationText: position.coords.latitude + ',' + position.coords.longitude, notes: notes.trim() || '' }
        if (startDate && endDate) formData.dateRange = { startDate, endDate }
        submitQuery(formData)
      },
      (locationError) => {
        if (locationError.code === 1) onError('Location denied')
        else if (locationError.code === 2) onError('Location unavailable')
        else if (locationError.code === 3) onError('Location timed out')
        else onError('Could not get location')
        setLoading(false)
      }
    )
  }

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <div className="form-group">
        <label htmlFor="location">Location</label>
        <input id="location" type="text" value={location} onChange={event => setLocation(event.target.value)} placeholder="City, zip, or lat,lon" disabled={loading} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="startDate">Start (optional)</label>
          <input id="startDate" type="date" value={startDate} onChange={event => setStartDate(event.target.value)} disabled={loading} />
        </div>
        <div className="form-group">
          <label htmlFor="endDate">End (optional)</label>
          <input id="endDate" type="date" value={endDate} onChange={event => setEndDate(event.target.value)} min={startDate} disabled={loading} />
        </div>
      </div>
      <div className="form-group">
        <label htmlFor="notes">Notes (optional)</label>
        <textarea id="notes" value={notes} onChange={event => setNotes(event.target.value)} rows="2" disabled={loading} />
      </div>
      <div className="form-actions">
        <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Searching...' : 'Search & Save'}</button>
        <button type="button" onClick={handleUseLocation} disabled={loading} className="btn btn-secondary">Use my location</button>
      </div>
    </form>
  )
}
