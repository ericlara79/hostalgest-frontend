// Extrae un mensaje legible de un error de Axios (Laravel 422/409/etc.)
export function extraerMensajeError(err, fallback = 'Ocurrió un error') {
  const data = err?.response?.data
  if (!data) return err?.message || fallback

  // Si Laravel devuelve errores de validación 422
  if (data.errors && typeof data.errors === 'object') {
    const primerCampo = Object.keys(data.errors)[0]
    if (primerCampo && Array.isArray(data.errors[primerCampo])) {
      return data.errors[primerCampo][0]
    }
  }

  // Si hay message general (401, 403, 409, 500, etc.)
  if (typeof data.message === 'string' && data.message.length > 0) {
    return data.message
  }

  return fallback
}