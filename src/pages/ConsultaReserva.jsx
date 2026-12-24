import { useState } from 'react'
import { Link } from 'react-router-dom'
import { consultarReservaPorCodigo } from '../api/reservas'
import { extraerMensajeError } from '../api/errorHelper'

export default function ConsultaReserva() {
  const [codigo, setCodigo] = useState('')
  const [reserva, setReserva] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleBuscar = async (e) => {
    e.preventDefault()
    setError('')
    setReserva(null)
    setLoading(true)
    try {
      const res = await consultarReservaPorCodigo(codigo.trim())
      setReserva(res.data)
    } catch (err) {
      setError(extraerMensajeError(err, 'Reserva no encontrada'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 text-center">Consultar mi reserva</h1>
        <p className="text-center text-gray-500 text-sm mb-6">Ingresa el código que recibiste</p>

        <form onSubmit={handleBuscar} className="flex gap-2 mb-4">
          <input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Código de reserva"
            required
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-lg"
          >
            {loading ? '...' : 'Buscar'}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {reserva && (
          <div className="border border-gray-200 rounded-xl p-4 space-y-1 text-sm">
            <p><span className="font-semibold">Código:</span> {reserva.codigo}</p>
            <p><span className="font-semibold">Estado:</span> {reserva.estado}</p>
            <p><span className="font-semibold">Habitación:</span> {reserva.habitacion?.numero}</p>
            <p><span className="font-semibold">Inicio:</span> {reserva.fecha_inicio ? new Date(reserva.fecha_inicio).toLocaleString('es-CO') : '—'}</p>
            <p><span className="font-semibold">Fin:</span> {reserva.fecha_fin ? new Date(reserva.fecha_fin).toLocaleString('es-CO') : '—'}</p>
            <p><span className="font-semibold">Total:</span> ${Number(reserva.total).toLocaleString('es-CO')}</p>
          </div>
        )}

        <div className="text-center mt-6">
          <Link to="/reservar" className="text-sm text-blue-600 underline">
            Hacer una nueva reserva
          </Link>
        </div>
      </div>
    </div>
  )
}