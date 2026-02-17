import { useState } from 'react'
import EditModal from './EditModal'
import './SavedQueriesList.css'

function SavedQueriesList({ queries, onSelect, onDelete, selectedId }) {
  const [editingQuery, setEditingQuery] = useState(null)

  function handleEdit(query) {
    setEditingQuery(query)
  }

  function handleExport(format) {
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000'
    const url = base + '/api/export/' + format
    window.open(url, '_blank')
  }

  if (queries.length === 0) {
    return (
      <div className="saved-queries">
        <h2>Saved Searches</h2>
        <p className="empty-message">No saved searches yet.</p>
      </div>
    )
  }

  return (
    <div className="saved-queries">
      <div className="queries-header">
        <h2>Saved Searches ({queries.length})</h2>
        <div className="export-buttons">
          <button onClick={() => handleExport('json')} className="btn-export">Export JSON</button>
          <button onClick={() => handleExport('csv')} className="btn-export">Export CSV</button>
        </div>
      </div>

      <div className="queries-list">
        {queries.map(query => (
          <div 
            key={query._id} 
            className={`query-item ${selectedId === query._id ? 'selected' : ''}`}
          >
            <div className="query-info" onClick={() => onSelect(query._id)}>
              <div className="query-location">
                <strong>{query.resolvedLocation.name}</strong>
                {query.resolvedLocation.country && (
                  <span className="query-country">, {query.resolvedLocation.country}</span>
                )}
              </div>
              <div className="query-meta">
                <span>Input: {query.inputLocationText}</span>
                {query.dateRange?.startDate && (
                  <span>
                    {new Date(query.dateRange.startDate).toLocaleDateString()} - 
                    {query.dateRange.endDate ? new Date(query.dateRange.endDate).toLocaleDateString() : 'N/A'}
                  </span>
                )}
                <span className="query-date">
                  Saved: {new Date(query.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
            <div className="query-actions">
              <button onClick={() => onSelect(query._id)} className="btn-action">View</button>
              <button onClick={() => handleEdit(query)} className="btn-action">Edit</button>
              <button onClick={() => onDelete(query._id)} className="btn-action btn-delete">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {editingQuery && (
        <EditModal
          query={editingQuery}
          onClose={() => setEditingQuery(null)}
          onSuccess={() => {
            setEditingQuery(null)
            if (selectedId === editingQuery._id) {
              onSelect(editingQuery._id)
            }
          }}
        />
      )}
    </div>
  )
}

export default SavedQueriesList
