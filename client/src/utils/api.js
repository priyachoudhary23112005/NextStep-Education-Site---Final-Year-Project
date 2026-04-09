import axios from 'axios'
import { useAuth } from '@clerk/clerk-react'

// ✅ Base axios instance (for public routes only - no auth)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

// ✅ useApi hook - for authenticated requests
export const useApi = () => {
  const { getToken } = useAuth()

  const getHeaders = async () => {
    const token = await getToken()
    if (!token) {
      console.error('❌ No Clerk token found - user may not be signed in')
      throw new Error('User not authenticated')
    }
    return { Authorization: `Bearer ${token}` }
  }

  return {
    get: async (url) => {
      const headers = await getHeaders()
      return api.get(url, { headers })
    },
    post: async (url, data) => {
      const headers = await getHeaders()
      return api.post(url, data, { headers })
    },
    put: async (url, data) => {
      const headers = await getHeaders()
      return api.put(url, data, { headers })
    },
    delete: async (url) => {
      const headers = await getHeaders()
      return api.delete(url, { headers })
    },
  }
}

export default api