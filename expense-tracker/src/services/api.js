import axios from 'axios'

// Base URL for JSON-Server
const API_BASE_URL = 'http://localhost:3001'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000, // 5 second timeout
})

// Add response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
)

// Transactions API
export const transactionsAPI = {
  getAll: async () => {
    const response = await api.get('/transactions')
    return response.data
  },

  getById: async (id) => {
    const response = await api.get(`/transactions/${id}`)
    return response.data
  },

  create: async (transaction) => {
    const response = await api.post('/transactions', transaction)
    return response.data
  },

  update: async (id, transaction) => {
    const response = await api.put(`/transactions/${id}`, transaction)
    return response.data
  },

  patch: async (id, updates) => {
    const response = await api.patch(`/transactions/${id}`, updates)
    return response.data
  },

  delete: async (id) => {
    await api.delete(`/transactions/${id}`)
    return id
  },
}

// Budgets API
export const budgetsAPI = {
  getAll: async () => {
    const response = await api.get('/budgets')
    return response.data
  },

  getById: async (id) => {
    const response = await api.get(`/budgets/${id}`)
    return response.data
  },

  getByCategory: async (category) => {
    const response = await api.get('/budgets', {
      params: { category },
    })
    return response.data.find((b) => b.category === category)
  },

  create: async (budget) => {
    const response = await api.post('/budgets', budget)
    return response.data
  },

  update: async (id, budget) => {
    const response = await api.put(`/budgets/${id}`, budget)
    return response.data
  },

  patch: async (id, updates) => {
    const response = await api.patch(`/budgets/${id}`, updates)
    return response.data
  },

  delete: async (id) => {
    await api.delete(`/budgets/${id}`)
    return id
  },
}

// Savings Goals API
export const savingsGoalsAPI = {
  getAll: async () => {
    const response = await api.get('/savingsGoals')
    return response.data
  },

  getById: async (id) => {
    const response = await api.get(`/savingsGoals/${id}`)
    return response.data
  },

  create: async (goal) => {
    const response = await api.post('/savingsGoals', goal)
    return response.data
  },

  update: async (id, goal) => {
    const response = await api.put(`/savingsGoals/${id}`, goal)
    return response.data
  },

  patch: async (id, updates) => {
    const response = await api.patch(`/savingsGoals/${id}`, updates)
    return response.data
  },

  delete: async (id) => {
    await api.delete(`/savingsGoals/${id}`)
    return id
  },
}

// Users API (for authentication & profile management)
export const usersAPI = {
  getAll: async () => {
    const response = await api.get('/users')
    return response.data
  },

  getById: async (id) => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },

  getByEmail: async (email) => {
    const response = await api.get('/users', {
      params: { email },
    })
    return response.data.find((u) => u.email === email)
  },

  create: async (user) => {
    const response = await api.post('/users', user)
    return response.data
  },

  update: async (id, user) => {
    const response = await api.put(`/users/${id}`, user)
    return response.data
  },

  patch: async (id, updates) => {
    const response = await api.patch(`/users/${id}`, updates)
    return response.data
  },

  delete: async (id) => {
    await api.delete(`/users/${id}`)
    return id
  },
}

export default api
