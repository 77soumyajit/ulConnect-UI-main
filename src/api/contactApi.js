import api from './axios'

export const getContacts = async (params = {}) => {
  const response = await api.get('/contacts/', { params })
  return response.data
}

export const getContact = async (contactId) => {
  const response = await api.get(`/contacts/${contactId}`)
  return response.data
}

export const createContact = async (contactData) => {
  const response = await api.post('/contacts/', contactData)
  return response.data
}

export const updateContact = async (contactId, contactData) => {
  const response = await api.put(`/contacts/${contactId}`, contactData)
  return response.data
}

export const deleteContact = async (contactId) => {
  const response = await api.delete(`/contacts/${contactId}`)
  return response.data
}