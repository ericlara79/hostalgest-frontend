import { useState } from 'react'
import { consultarDisponibilidad } from '../api/habitaciones'
import { crearReservaPublica } from '../api/reservas'
import { extraerMensajeError } from '../api/errorHelper'
import { Link } from 'react-router-dom'

export default function ReservaPublica() {
  const [form, setForm] = useState({
    inicio: '',
    fin: '',
    tipo_tarifa: 'noche',
    nombre: '',
    documento: '',
    telefono: '',
    email: '',
  })
  const [habitaciones, setHabitaciones] = useState([])
  const [habitacionId, setHabitacionId] = useState('')
  const [cargandoDisp, setCargandoDisp] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [codigo, setCodigo] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const buscarDisponibilidad = async () => {
    setError('')
    if (!form.inicio || !form.fin) {
      setError('Debes seleccionar fecha de inicio y fin')
      return
    }
    if (new Date(form.fin) <= new Date(form.inicio)) {
      setError('La fecha de fin debe ser posterior a la de inicio')
      return
    }
    setCargandoDisp(true)
    try {
      const res = await consultarDisponibilidad(form.inicio, form.fin)
      setHabitaciones(res.data)
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo consultar disponibilidad'))
    } finally {
      setCargandoDisp(false)
    }
  }

  const handleReservar = async (e) => {
    e.preventDefault()
    setError('')
    if (new Date(form.fin) <= new Date(form.inicio)) {
      setError('La fecha de fin debe ser posterior a la de inicio')
      return
    }
    if (!habitacionId) {
      setError('Selecciona una habitación')
      return
    }
    setEnviando(true)
    try {
     const payload = {
  huesped: {
    nombre: form.nombre,
    documento: form.documento,
    telefono: form.telefono,
    email: form.email || null,
  },
  habitacion_id: habitacionId,
  fecha_inicio: form.inicio,
  fecha_fin: form.fin,
  tipo_tarifa: form.tipo_tarifa,
}
const res = await crearReservaPublica(payload)
      setCodigo(res.data.codigo || res.data.reserva?.codigo || '')
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo crear la reserva'))
    } finally {
      setEnviando(false)
    }
  }

  if (codigo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <h2 className="text-xl font-bold text-green-700">¡Reserva creada!</h2>
          <p className="text-gray-600 mt-2">Guarda tu código para consultar tu reserva:</p>
          <p className="text-3xl font-mono font-bold text-blue-700 my-4">{codigo}</p>
          <Link to="/consulta" className="text-blue-600 underline text-sm">
            Consultar mi reserva
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 text-center">Reserva en HostalGest</h1>
        <p className="text-center text-gray-500 text-sm mb-6">
          Consulta disponibilidad y reserva sin crear cuenta
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Inicio</label>
            <input
              type="datetime-local"
              name="inicio"
              value={form.inicio}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fin</label>
            <input
              type="datetime-local"
              name="fin"
              value={form.fin}
              min={form.inicio}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tarifa</label>
            <select
              name="tipo_tarifa"
              value={form.tipo_tarifa}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="noche">Por noche</option>
              <option value="hora">Por hora</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={buscarDisponibilidad}
          disabled={cargandoDisp}
          className="w-full bg-slate-800 hover:bg-slate-900 text-white font-medium py-2 rounded-lg mb-6"
        >
          {cargandoDisp ? 'Consultando...' : 'Consultar disponibilidad'}
        </button>

        {habitaciones.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Habitaciones disponibles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {habitaciones.map((h) => (
                <label
                  key={h.id}
                  className={`flex items-center justify-between p-3 border-2 rounded-xl cursor-pointer ${
                    habitacionId === h.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                >
                  <div>
                    <p className="font-semibold">#{h.numero} - {h.tipo}</p>
                    <p className="text-xs text-gray-500">${h.tarifa_noche?.toLocaleString('es-CO')} / noche</p>
                  </div>
                  <input
                    type="radio"
                    name="habitacion"
                    value={h.id}
                    checked={habitacionId === h.id}
                    onChange={() => setHabitacionId(h.id)}
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleReservar} className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-700">Tus datos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              name="nombre"
              placeholder="Nombre completo"
              value={form.nombre}
              onChange={handleChange}
              required
              className="px-3 py-2 border border-gray-300 rounded-lg"
            />
            <input
              name="documento"
              placeholder="Documento"
              value={form.documento}
              onChange={handleChange}
              required
              className="px-3 py-2 border border-gray-300 rounded-lg"
            />
            <input
              name="telefono"
              placeholder="Teléfono"
              value={form.telefono}
              onChange={handleChange}
              required
              className="px-3 py-2 border border-gray-300 rounded-lg"
            />
            <input
              name="email"
              type="email"
              placeholder="Correo (opcional)"
              value={form.email}
              onChange={handleChange}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg disabled:opacity-60"
          >
            {enviando ? 'Reservando...' : 'Confirmar reserva'}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link to="/consulta" className="text-sm text-blue-600 underline">
            ¿Ya tienes un código? Consulta tu reserva
          </Link>
        </div>
      </div>
    </div>
  )
}