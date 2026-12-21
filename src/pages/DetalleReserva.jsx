import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

const reservaMock = {
  id: 1,
  codigo: 'RES-001',
  huesped: { nombre: 'Juan Pérez', documento: '12345678', telefono: '3001234567' },
  habitacion: { numero: '101', tipo: 'Sencilla' },
  fecha_inicio: new Date(Date.now() - 3600 * 1000 * 1.5).toISOString(), // hace 1.5 horas
  fecha_fin: '2026-12-22T12:00',
  tipo_tarifa: 'hora',
  total: 60000,
  estado: 'en_curso',
  origen: 'mostrador',
}

export default function DetalleReserva() {
  const { id } = useParams()
  const [reserva, setReserva] = useState(reservaMock)
  const [error, setError] = useState('')
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState('')

  useEffect(() => {
    if (reserva.tipo_tarifa !== 'hora' || reserva.estado !== 'en_curso') {
      setTiempoTranscurrido('')
      return
    }

    const actualizar = () => {
      const inicio = new Date(reserva.fecha_inicio).getTime()
      const ahora = Date.now()
      const diff = Math.max(0, ahora - inicio)
      const horas = Math.floor(diff / 3600000)
      const minutos = Math.floor((diff % 3600000) / 60000)
      const segundos = Math.floor((diff % 60000) / 1000)
      setTiempoTranscurrido(
        `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`
      )
    }

    actualizar()
    const interval = setInterval(actualizar, 1000)
    return () => clearInterval(interval)
  }, [reserva.tipo_tarifa, reserva.estado, reserva.fecha_inicio])

  const hacerCheckin = () => {
    if (reserva.estado !== 'confirmada') {
      setError('Solo se puede hacer check-in a reservas confirmadas')
      return
    }
    setReserva({ ...reserva, estado: 'en_curso', fecha_inicio: new Date().toISOString() })
    setError('')
  }

  const hacerCheckout = () => {
    if (reserva.estado !== 'en_curso') {
      setError('Solo se puede hacer check-out a reservas en curso')
      return
    }
    setReserva({ ...reserva, estado: 'finalizada' })
    setError('')
  }

  const cancelar = () => {
    if (reserva.estado === 'finalizada' || reserva.estado === 'cancelada') {
      setError('No se puede cancelar una reserva finalizada o cancelada')
      return
    }
    setReserva({ ...reserva, estado: 'cancelada' })
    setError('')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Detalle de Reserva</h1>
          <p className="text-gray-500 text-sm">ID #{id} · Código {reserva.codigo}</p>
        </div>
        <Link to="/reservas" className="text-sm text-blue-600 underline">
          Volver al listado
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info huésped */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-2">
          <h2 className="text-sm font-semibold text-gray-500 uppercase">Huésped</h2>
          <p className="font-bold text-gray-800">{reserva.huesped.nombre}</p>
          <p className="text-sm text-gray-600">Doc: {reserva.huesped.documento}</p>
          <p className="text-sm text-gray-600">Tel: {reserva.huesped.telefono}</p>
        </div>

        {/* Info habitación */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-2">
          <h2 className="text-sm font-semibold text-gray-500 uppercase">Habitación</h2>
          <p className="font-bold text-gray-800">#{reserva.habitacion.numero}</p>
          <p className="text-sm text-gray-600">{reserva.habitacion.tipo}</p>
        </div>

        {/* Fechas y total */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-2">
          <h2 className="text-sm font-semibold text-gray-500 uppercase">Reserva</h2>
          <p className="text-sm text-gray-600">Inicio: {new Date(reserva.fecha_inicio).toLocaleString('es-CO')}</p>
          <p className="text-sm text-gray-600">Fin: {reserva.fecha_fin.replace('T', ' ')}</p>
          <p className="text-sm text-gray-600">Tarifa: {reserva.tipo_tarifa}</p>
          <p className="font-bold text-blue-700 text-lg">${reserva.total.toLocaleString('es-CO')}</p>
        </div>
      </div>

      {/* Temporizador si es por hora y está en curso */}
      {tiempoTranscurrido && (
        <div className="mt-6 bg-slate-900 text-white rounded-xl p-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase text-slate-400">Tiempo transcurrido (tarifa por hora)</p>
            <p className="text-3xl font-mono font-bold mt-1">{tiempoTranscurrido}</p>
          </div>
          <span className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></span>
        </div>
      )}

      {/* Estado y acciones */}
      <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Estado actual</p>
            <p className="text-lg font-bold capitalize text-gray-800">{reserva.estado.replace('_', ' ')}</p>
          </div>
          <div className="flex gap-2">
            {reserva.estado === 'confirmada' && (
              <button onClick={hacerCheckin} className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium">
                Hacer Check-in
              </button>
            )}
            {reserva.estado === 'en_curso' && (
              <button onClick={hacerCheckout} className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-medium">
                Hacer Check-out y cobrar
              </button>
            )}
            {(reserva.estado === 'pendiente' || reserva.estado === 'confirmada' || reserva.estado === 'en_curso') && (
              <button onClick={cancelar} className="px-4 py-2 rounded-lg border border-red-300 text-red-700 font-medium">
                Cancelar
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
            {error}
          </div>
        )}
      </div>
    </div>
  )
}