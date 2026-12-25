import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const TOKEN_STORAGE_KEY = 'finance-tracker-token'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
)

function createResourceAPI(resource) {
  return {
    getAll: async (params) => {
      const response = await api.get(`/${resource}`, params ? { params } : undefined)
      return response.data
    },
    getById: async (id) => {
      const response = await api.get(`/${resource}/${id}`)
      return response.data
    },
    create: async (payload) => {
      const response = await api.post(`/${resource}`, payload)
      return response.data
    },
    update: async (id, payload) => {
      const response = await api.put(`/${resource}/${id}`, payload)
      return response.data
    },
    patch: async (id, updates) => {
      const response = await api.patch(`/${resource}/${id}`, updates)
      return response.data
    },
    delete: async (id) => {
      await api.delete(`/${resource}/${id}`)
      return id
    },
  }
}

export const authAPI = {
  signup: async ({ name, email, password }) => {
    const response = await api.post('/auth/signup', { name, email, password })
    return response.data
  },
  login: async ({ email, password }) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },
  me: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },
  updateProfile: async ({ name }) => {
    const response = await api.patch('/auth/profile', { name })
    return response.data
  },
  changePassword: async ({ currentPassword, newPassword }) => {
    const response = await api.patch('/auth/password', { currentPassword, newPassword })
    return response.data
  },
}

export const healthAPI = {
  check: async () => {
    const response = await api.get('/health')
    return response.data
  },
}

export const transactionsAPI = createResourceAPI('transactions')
export const budgetsAPI = createResourceAPI('budgets')
export const savingsGoalsAPI = createResourceAPI('savingsGoals')
export const recurringAPI = createResourceAPI('recurringTransactions')
export const billsAPI = createResourceAPI('bills')
export const subscriptionsAPI = createResourceAPI('subscriptions')
export const customCategoriesAPI = createResourceAPI('customCategories')
export const notificationStatesAPI = createResourceAPI('notificationStates')
export const userPreferencesAPI = createResourceAPI('userPreferences')

export default api
