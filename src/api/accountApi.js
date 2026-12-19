
import api from './axios'

export const getAccounts = async () => {
  const response = await api.get('/accounts/')
  return response.data
}

export const getAccount = async (accountId) => {
  const response = await api.get(`/accounts/${accountId}`)
  return response.data
}

export const createAccount = async (accountData) => {
  const response = await api.post('/accounts/', accountData)
  return response.data
}

export const updateAccount = async (accountId, accountData) => {
  const response = await api.put(`/accounts/${accountId}`, accountData)
  return response.data
}

export const deleteAccount = async (accountId) => {
  const response = await api.delete(`/accounts/${accountId}`)
  return response.data
}
