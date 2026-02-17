import axios from 'axios'

const backendBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const apiClient = axios.create({
  baseURL: backendBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
})

export async function fetchQueries() {
  const response = await apiClient.get('/api/queries')
  return response.data
}

export async function fetchQueryById(queryId) {
  const response = await apiClient.get('/api/queries/' + queryId)
  return response.data
}

export async function createQuery(queryData) {
  const response = await apiClient.post('/api/queries', queryData)
  return response.data
}

export async function updateQuery(queryId, queryData) {
  const response = await apiClient.put('/api/queries/' + queryId, queryData)
  return response.data
}

export async function deleteQuery(queryId) {
  const response = await apiClient.delete('/api/queries/' + queryId)
  return response.data
}

export default apiClient
