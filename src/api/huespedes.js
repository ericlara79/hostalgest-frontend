import api from './axios'

export const buscarHuespedes = (buscar) => api.get('/huespedes', { params: { buscar } })
export const crearHuesped = (data) => api.post('/huespedes', data)
export const editarHuesped = (id, data) => api.put(`/huespedes/${id}`, data)