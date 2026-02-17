import { useState } from 'react'
import { updateQuery } from '../services/api'
import './EditModal.css'

function EditModal({ query, onClose, onSuccess }) {
  const [location, setLocation] = useState(query.inputLocationText)
  const [startDate, setStartDate] = useState(
    query.dateRange?.startDate ? new Date(query.dateRange.startDate).toISOString().split('T')[0] : ''
  )
  const [endDate, setEndDate] = useState(
    query.dateRange?.endDate ? new Date(query.dateRange.endDate).toISOString().split('T')[0] : ''
  )
  const [notes, setNotes] = useState(query.notes || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const formData = {
        inputLocationText: location.trim(),
        notes: notes.trim() || null
      }
      if (startDate && endDate) {
        formData.dateRange = { startDate: startDate, endDate: endDate }
      } else {
        formData.dateRange = null
      }

      await updateQuery(query._id, formData)
      onSuccess()
    } catch (error) {
      const message = (error.response && error.response.data && error.response.data.error && error.response.data.error.message) || 'Could not update.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Weather Query</h2>
          <button onClick={onClose} className="modal-close">×</button>
        </div>

        {error && (
          <div className="modal-error">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                min={startDate}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={loading} className="btn btn-cancel">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditModal
