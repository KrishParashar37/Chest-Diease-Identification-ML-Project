import axios from 'axios'

const rawBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
// Normalize so whether the env var is "https://api.myclinic.com" or "https://api.myclinic.com/api/v1", it always resolves correctly:
const API_BASE_URL = rawBase.endsWith('/api/v1') ? rawBase : `${rawBase.replace(/\/+$/, '')}/api/v1`

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach bearer token if authenticated
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('chestai_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default apiClient
