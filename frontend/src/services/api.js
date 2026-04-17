import axios from 'axios'

const API_BASE = '/api'

export async function uploadCsv(file) {
  const formData = new FormData()
  // Key must match @RequestParam("file") in CsvController.java
  formData.append('file', file)

  try {
    const response = await axios.post(`${API_BASE}/transactions/upload`, formData)
    return response.data
  } catch (err) {
    const backendMessage = err.response?.data?.error
    throw new Error(backendMessage || 'Failed to connect to the backend. Is it running?')
  }
}

export async function checkHealth() {
  const response = await axios.get(`${API_BASE}/health`)
  return response.data
}
