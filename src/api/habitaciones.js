import api from './axios'

export const listarHabitaciones = () => api.get('/habitaciones')
export const obtenerHabitacion = (id) => api.get(`/habitaciones/${id}`)
export const crearHabitacion = (data) => api.post('/habitaciones', data)
export const editarHabitacion = (id, data) => api.put(`/habitaciones/${id}`, data)
export const cambiarEstadoHabitacion = (id, estado) => api.patch(`/habitaciones/${id}/estado`, { estado })
export const eliminarHabitacion = (id) => api.delete(`/habitaciones/${id}`)
export const consultarDisponibilidad = (inicio, fin) =>
  api.get('/disponibilidad', { params: { inicio, fin } })