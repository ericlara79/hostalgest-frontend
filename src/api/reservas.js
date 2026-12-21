import api from './axios'

export const crearReservaPublica = (data) => api.post('/reservas/publica', data)
export const consultarReservaPorCodigo = (codigo) => api.get(`/reservas/consulta/${codigo}`)
export const crearReservaMostrador = (data) => api.post('/reservas', data)
export const listarReservas = (params) => api.get('/reservas', { params })
export const obtenerReserva = (id) => api.get(`/reservas/${id}`)
export const modificarReserva = (id, data) => api.put(`/reservas/${id}`, data)
export const cancelarReserva = (id) => api.delete(`/reservas/${id}`)
export const hacerCheckin = (id) => api.post(`/reservas/${id}/checkin`)
export const hacerCheckout = (id) => api.post(`/reservas/${id}/checkout`)