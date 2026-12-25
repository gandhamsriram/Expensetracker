import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 8000,
})

// Attach JWT bearer token when running against the Express/MongoDB backend
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finance-tracker-token')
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

export const transactionsAPI = createResourceAPI('transactions')
export const budgetsAPI = {
  ...createResourceAPI('budgets'),
  getByCategory: async (category) => {
    const response = await api.get('/budgets', { params: { category } })
    return response.data.find((b) => b.category === category)
  },
}
export const savingsGoalsAPI = createResourceAPI('savingsGoals')
export const recurringAPI = createResourceAPI('recurringTransactions')
export const billsAPI = createResourceAPI('bills')
export const subscriptionsAPI = createResourceAPI('subscriptions')
export const customCategoriesAPI = createResourceAPI('customCategories')
export const notificationStatesAPI = createResourceAPI('notificationStates')
export const userPreferencesAPI = createResourceAPI('userPreferences')

export const usersAPI = {
  ...createResourceAPI('users'),
  getByEmail: async (email) => {
    const response = await api.get('/users', { params: { email } })
    return response.data.find((u) => u.email === email)
  },
}

export default api
