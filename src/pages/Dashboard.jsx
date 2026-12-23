import { useState, useEffect } from 'react'
import { listarHabitaciones, cambiarEstadoHabitacion } from '../api/habitaciones'
import { extraerMensajeError } from '../api/errorHelper'

const estadoStyles = {
  disponible: { bg: 'bg-green-100', border: 'border-green-500', badge: 'bg-green-500', text: 'text-green-700' },
  ocupada: { bg: 'bg-red-100', border: 'border-red-500', badge: 'bg-red-500', text: 'text-red-700' },
  reservada: { bg: 'bg-yellow-100', border: 'border-yellow-500', badge: 'bg-yellow-500', text: 'text-yellow-700' },
  limpieza: { bg: 'bg-blue-100', border: 'border-blue-500', badge: 'bg-blue-500', text: 'text-blue-700' },
  mantenimiento: { bg: 'bg-gray-200', border: 'border-gray-500', badge: 'bg-gray-500', text: 'text-gray-700' },
}

const transicionesPermitidas = {
  limpieza: ['disponible'],
  disponible: ['mantenimiento'],
  mantenimiento: ['disponible'],
}

export default function Dashboard() {
  const [habitaciones, setHabitaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [seleccionada, setSeleccionada] = useState(null)
  const [cambiando, setCambiando] = useState(false)

  const cargarHabitaciones = async () => {
    setCargando(true)
    setError('')
    try {
      const res = await listarHabitaciones()
      // Laravel puede devolver el array directo o dentro de data
      const data = Array.isArray(res.data) ? res.data : res.data.data || []
      setHabitaciones(data)
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudieron cargar las habitaciones'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarHabitaciones()
  }, [])

  const conteo = habitaciones.reduce((acc, h) => {
    acc[h.estado] = (acc[h.estado] || 0) + 1
    return acc
  }, {})

  const cambiarEstado = async (id, nuevoEstado) => {
    setCambiando(true)
    setError('')
    try {
      await cambiarEstadoHabitacion(id, nuevoEstado)
      setHabitaciones((prev) =>
        prev.map((h) => (h.id === id ? { ...h, estado: nuevoEstado } : h))
      )
      setSeleccionada(null)
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo cambiar el estado'))
    } finally {
      setCambiando(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Mapa de Habitaciones</h1>
          <p className="text-gray-500 text-sm">Estado en tiempo real del establecimiento</p>
        </div>
        <button
          onClick={cargarHabitaciones}
          disabled={cargando}
          className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-60"
        >
          {cargando ? 'Cargando...' : 'Actualizar'}
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {/* Leyenda y contadores */}
      <div className="flex flex-wrap gap-3 mb-6">
        {Object.entries(estadoStyles).map(([estado, style]) => (
          <div key={estado} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm">
            <span className={`w-3 h-3 rounded-full ${style.badge}`}></span>
            <span className="text-sm capitalize text-gray-700">{estado}</span>
            <span className="text-sm font-bold text-gray-900">{conteo[estado] || 0}</span>
          </div>
        ))}
      </div>

      {cargando && habitaciones.length === 0 ? (
        <div className="text-center text-gray-500 py-10">Cargando habitaciones...</div>
      ) : habitaciones.length === 0 ? (
        <div className="text-center text-gray-500 py-10">No hay habitaciones registradas.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {habitaciones.map((h) => {
            const style = estadoStyles[h.estado] || estadoStyles.disponible
            return (
              <div
                key={h.id}
                onClick={() => setSeleccionada(h)}
                className={`${style.bg} border-l-4 ${style.border} rounded-xl p-4 shadow-sm hover:shadow-md transition cursor-pointer`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-2xl font-bold text-gray-800">#{h.numero}</p>
                    <p className="text-xs text-gray-600">{h.tipo}</p>
                  </div>
                  <span className={`w-3 h-3 rounded-full ${style.badge}`}></span>
                </div>
                <div className="mt-4">
                  <p className={`text-xs font-semibold capitalize ${style.text}`}>
                    {h.estado}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    ${Number(h.tarifa_noche).toLocaleString('es-CO')} / noche
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal de cambio de estado (RF-09) */}
      {seleccionada && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
          onClick={() => setSeleccionada(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-gray-800 mb-1">
              Habitación #{seleccionada.numero}
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Estado actual: <span className="font-semibold capitalize">{seleccionada.estado}</span>
            </p>

            <div className="space-y-2">
              {(transicionesPermitidas[seleccionada.estado] || []).length > 0 ? (
                <>
                  <p className="text-xs text-gray-500">Cambiar estado a:</p>
                  {transicionesPermitidas[seleccionada.estado].map((estado) => (
                    <button
                      key={estado}
                      disabled={cambiando}
                      onClick={() => cambiarEstado(seleccionada.id, estado)}
                      className={`w-full text-left px-4 py-2 rounded-lg border font-medium capitalize ${estadoStyles[estado].bg} ${estadoStyles[estado].text} border-gray-200 hover:shadow-sm transition disabled:opacity-60`}
                    >
                      {estado}
                    </button>
                  ))}
                </>
              ) : (
                <p className="text-sm text-gray-500">
                  Esta habitación no admite cambio de estado manual en este momento.
                </p>
              )}
            </div>

            <button
              onClick={() => setSeleccionada(null)}
              className="mt-4 w-full px-4 py-2 rounded-lg border border-gray-300 text-gray-700"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}