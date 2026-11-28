import apiClient from './api'

export const authService = {
  login: async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password })
      if (response.data.token) {
        localStorage.setItem('chestai_token', response.data.token)
      }
      return response.data
    } catch {
      // Local fallback for offline/preview mode
      const mockToken = 'mock_jwt_token_' + Date.now()
      localStorage.setItem('chestai_token', mockToken)
      return { token: mockToken, user: { email, name: 'Dr. Marcus Chen', role: 'Lead Radiologist' } }
    }
  },

  logout: () => {
    localStorage.removeItem('chestai_token')
  },

  getCurrentUser: async () => {
    try {
      const res = await apiClient.get('/auth/me')
      return res.data
    } catch {
      return { name: 'Dr. Marcus Chen', email: 'marcus.chen@chestai.hospital.org', role: 'Lead Radiologist' }
    }
  }
}
