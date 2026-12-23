import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  obtenerReserva,
  hacerCheckin,
  hacerCheckout,
  cancelarReserva,
} from '../api/reservas'
import { extraerMensajeError } from '../api/errorHelper'

export default function DetalleReserva() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [reserva, setReserva] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState('')

  const cargarReserva = async () => {
    setCargando(true)
    setError('')
    try {
      const res = await obtenerReserva(id)
      const data = res.data?.reserva || res.data?.data || res.data
      setReserva(data)
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo cargar la reserva'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarReserva()
  }, [id])

  // Temporizador para tarifas por hora en curso (RF-33)
  useEffect(() => {
    if (!reserva || reserva.tipo_tarifa !== 'hora' || reserva.estado !== 'en_curso') {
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
  }, [reserva])

  const ejecutarAccion = async (accion, mensajeError) => {
    setError('')
    setProcesando(true)
    try {
      await accion()
      await cargarReserva()
    } catch (err) {
      setError(extraerMensajeError(err, mensajeError))
    } finally {
      setProcesando(false)
    }
  }

  const handleCheckin = () =>
    ejecutarAccion(() => hacerCheckin(id), 'No se pudo hacer check-in')

  const handleCheckout = () =>
    ejecutarAccion(() => hacerCheckout(id), 'No se pudo hacer check-out')

  const handleCancelar = () => {
    if (!window.confirm('¿Cancelar esta reserva?')) return
    ejecutarAccion(() => cancelarReserva(id), 'No se pudo cancelar la reserva')
  }

  if (cargando) {
    return (
      <div className="text-center text-gray-500 py-10">Cargando reserva...</div>
    )
  }

  if (!reserva) {
    return (
      <div>
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2 mb-4">
          {error || 'Reserva no encontrada'}
        </div>
        <Link to="/reservas" className="text-blue-600 underline text-sm">
          Volver al listado
        </Link>
      </div>
    )
  }

  const huespedNombre =
    reserva.huesped?.nombre || reserva.huesped_nombre || '—'
  const huespedDoc =
    reserva.huesped?.documento || reserva.documento || '—'
  const huespedTel =
    reserva.huesped?.telefono || reserva.telefono || '—'

  const habNumero =
    reserva.habitacion?.numero || reserva.habitacion_numero || reserva.habitacion_id || '—'
  const habTipo = reserva.habitacion?.tipo || reserva.habitacion_tipo || ''

  const formatearFecha = (f) =>
    f ? new Date(f).toLocaleString('es-CO') : '—'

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
          <p className="font-bold text-gray-800">{huespedNombre}</p>
          <p className="text-sm text-gray-600">Doc: {huespedDoc}</p>
          <p className="text-sm text-gray-600">Tel: {huespedTel}</p>
        </div>

        {/* Info habitación */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-2">
          <h2 className="text-sm font-semibold text-gray-500 uppercase">Habitación</h2>
          <p className="font-bold text-gray-800">#{habNumero}</p>
          <p className="text-sm text-gray-600">{habTipo}</p>
        </div>

        {/* Fechas y total */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-2">
          <h2 className="text-sm font-semibold text-gray-500 uppercase">Reserva</h2>
          <p className="text-sm text-gray-600">Inicio: {formatearFecha(reserva.fecha_inicio)}</p>
          <p className="text-sm text-gray-600">Fin: {formatearFecha(reserva.fecha_fin)}</p>
          <p className="text-sm text-gray-600">Tarifa: {reserva.tipo_tarifa}</p>
          <p className="font-bold text-blue-700 text-lg">
            ${Number(reserva.total || 0).toLocaleString('es-CO')}
          </p>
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
            <p className="text-lg font-bold capitalize text-gray-800">
              {String(reserva.estado || '').replace('_', ' ')}
            </p>
          </div>
          <div className="flex gap-2">
            {reserva.estado === 'confirmada' && (
              <button
                onClick={handleCheckin}
                disabled={procesando}
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium disabled:opacity-60"
              >
                {procesando ? 'Procesando...' : 'Hacer Check-in'}
              </button>
            )}
            {reserva.estado === 'en_curso' && (
              <button
                onClick={handleCheckout}
                disabled={procesando}
                className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-medium disabled:opacity-60"
              >
                {procesando ? 'Procesando...' : 'Hacer Check-out y cobrar'}
              </button>
            )}
            {(reserva.estado === 'pendiente' ||
              reserva.estado === 'confirmada' ||
              reserva.estado === 'en_curso') && (
              <button
                onClick={handleCancelar}
                disabled={procesando}
                className="px-4 py-2 rounded-lg border border-red-300 text-red-700 font-medium disabled:opacity-60"
              >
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