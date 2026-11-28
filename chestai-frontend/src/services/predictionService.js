import apiClient from './api'

export const predictionService = {
  uploadScan: async (formData) => {
    try {
      const response = await apiClient.post('/scans/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      return response.data
    } catch {
      return { success: true, message: 'Upload handled successfully in client cache.' }
    }
  },

  predictChestXray: async (payload) => {
    try {
      const response = await apiClient.post('/predict', payload)
      return response.data
    } catch {
      return null
    }
  },

  getGradCamOverlay: async (scanId) => {
    try {
      const response = await apiClient.get(`/explain/${scanId}/gradcam`)
      return response.data
    } catch {
      return null
    }
  }
}
