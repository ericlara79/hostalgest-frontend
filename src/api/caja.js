import api from './axios'

export const listarMovimientos = (fecha) => api.get('/caja/movimientos', { params: { fecha } })
export const registrarGasto = (data) => api.post('/caja/gastos', data)
export const obtenerResumenCaja = (fecha) => api.get('/caja/resumen', { params: { fecha } })