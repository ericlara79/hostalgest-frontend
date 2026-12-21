import api from './axios'

export const listarUsuarios = () => api.get('/usuarios')
export const crearUsuario = (data) => api.post('/usuarios', data)
export const editarUsuario = (id, data) => api.put(`/usuarios/${id}`, data)