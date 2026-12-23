import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { buscarHuespedes, crearHuesped } from '../api/huespedes'
import { consultarDisponibilidad } from '../api/habitaciones'
import { crearReservaMostrador } from '../api/reservas'
import { extraerMensajeError } from '../api/errorHelper'

export default function NuevaReserva() {
  const navigate = useNavigate()

  const [buscarDoc, setBuscarDoc] = useState('')
  const [buscandoHuesped, setBuscandoHuesped] = useState(false)
  const [huespedSeleccionado, setHuespedSeleccionado] = useState(null)
  const [mostrarNuevoHuesped, setMostrarNuevoHuesped] = useState(false)
  const [nuevoHuesped, setNuevoHuesped] = useState({
    nombre: '',
    documento: '',
    telefono: '',
    email: '',
  })

  const [form, setForm] = useState({
    inicio: '',
    fin: '',
    tipo_tarifa: 'noche',
    habitacion_id: '',
    checkin_inmediato: false,
  })

  const [habitaciones, setHabitaciones] = useState([])
  const [cargandoDisp, setCargandoDisp] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Buscar huésped por documento en el backend
  const buscarHuesped = async () => {
    if (!buscarDoc.trim()) {
      setError('Ingresa un documento para buscar')
      return
    }
    setError('')
    setBuscandoHuesped(true)
    try {
      const res = await buscarHuespedes(buscarDoc.trim())
      const data = Array.isArray(res.data) ? res.data : res.data.data || []
      // Buscamos coincidencia exacta por documento
      const found = data.find(
        (h) => String(h.documento) === String(buscarDoc.trim())
      )
      if (found) {
        setHuespedSeleccionado(found)
        setMostrarNuevoHuesped(false)
      } else {
        setHuespedSeleccionado(null)
        setMostrarNuevoHuesped(true)
        setNuevoHuesped({
          nombre: '',
          documento: buscarDoc.trim(),
          telefono: '',
          email: '',
        })
      }
    } catch (err) {
      // Si el endpoint devuelve 404 o vacío, asumimos que no existe y mostramos el form
      setHuespedSeleccionado(null)
      setMostrarNuevoHuesped(true)
      setNuevoHuesped({
        nombre: '',
        documento: buscarDoc.trim(),
        telefono: '',
        email: '',
      })
    } finally {
      setBuscandoHuesped(false)
    }
  }

  // Crear huésped nuevo en el backend
  const guardarHuesped = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await crearHuesped(nuevoHuesped)
      const creado = res.data?.data || res.data
      setHuespedSeleccionado(creado)
      setMostrarNuevoHuesped(false)
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo registrar el huésped'))
    }
  }

  // Consultar disponibilidad real de habitaciones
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
      const data = Array.isArray(res.data) ? res.data : res.data.data || []
      setHabitaciones(data)
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo consultar disponibilidad'))
    } finally {
      setCargandoDisp(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setExito('')

    if (!huespedSeleccionado) {
      setError('Debes seleccionar o registrar un huésped')
      return
    }
    if (!form.inicio || !form.fin) {
      setError('Debes seleccionar fecha de inicio y fin')
      return
    }
    if (new Date(form.fin) <= new Date(form.inicio)) {
      setError('La fecha de fin debe ser posterior a la de inicio')
      return
    }
    if (!form.habitacion_id) {
      setError('Debes seleccionar una habitación')
      return
    }

    setEnviando(true)
    try {
      const payload = {
        huesped_id: huespedSeleccionado.id,
        habitacion_id: Number(form.habitacion_id),
        fecha_inicio: form.inicio,
        fecha_fin: form.fin,
        tipo_tarifa: form.tipo_tarifa,
        checkin_inmediato: form.checkin_inmediato,
      }
      const res = await crearReservaMostrador(payload)
      const reserva = res.data?.reserva || res.data?.data || res.data
      setExito(`Reserva creada con código ${reserva?.codigo || ''}.`)
      // Opcional: redirigir al detalle o listado tras unos segundos
      setTimeout(() => navigate('/reservas'), 1500)
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo crear la reserva'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Nueva Reserva de Mostrador</h1>
          <p className="text-gray-500 text-sm">Registra una reserva walk-in o con huésped existente</p>
        </div>
        <Link to="/reservas" className="text-sm text-blue-600 underline">
          Volver al listado
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 space-y-6">
        {/* Buscar / registrar huésped */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-2">1. Huésped</h2>
          <div className="flex flex-wrap gap-2">
            <input
              value={buscarDoc}
              onChange={(e) => setBuscarDoc(e.target.value)}
              placeholder="Documento del huésped"
              className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg"
            />
            <button
              type="button"
              onClick={buscarHuesped}
              disabled={buscandoHuesped}
              className="px-4 py-2 bg-slate-800 text-white rounded-lg disabled:opacity-60"
            >
              {buscandoHuesped ? 'Buscando...' : 'Buscar'}
            </button>
          </div>

          {huespedSeleccionado && (
            <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
              <p className="font-semibold text-green-800">{huespedSeleccionado.nombre}</p>
              <p className="text-green-700">
                Doc: {huespedSeleccionado.documento} · Tel: {huespedSeleccionado.telefono || '—'}
              </p>
            </div>
          )}

          {mostrarNuevoHuesped && (
            <form
              onSubmit={guardarHuesped}
              className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50 p-4 rounded-lg"
            >
              <input
                placeholder="Nombre completo"
                value={nuevoHuesped.nombre}
                onChange={(e) => setNuevoHuesped({ ...nuevoHuesped, nombre: e.target.value })}
                required
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                placeholder="Documento"
                value={nuevoHuesped.documento}
                onChange={(e) => setNuevoHuesped({ ...nuevoHuesped, documento: e.target.value })}
                required
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                placeholder="Teléfono"
                value={nuevoHuesped.telefono}
                onChange={(e) => setNuevoHuesped({ ...nuevoHuesped, telefono: e.target.value })}
                required
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                placeholder="Correo (opcional)"
                value={nuevoHuesped.email}
                onChange={(e) => setNuevoHuesped({ ...nuevoHuesped, email: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
              <div className="sm:col-span-2 flex justify-end">
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
                  Guardar huésped
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Datos de reserva */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-700">2. Datos de la reserva</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Inicio</label>
              <input
                type="datetime-local"
                name="inicio"
                value={form.inicio}
                onChange={handleChange}
                required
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
                required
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
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-medium py-2 rounded-lg disabled:opacity-60"
          >
            {cargandoDisp ? 'Consultando...' : 'Consultar habitaciones disponibles'}
          </button>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Habitación</label>
            {habitaciones.length === 0 ? (
              <p className="text-sm text-gray-400">
                Consulta disponibilidad para ver las habitaciones libres en esas fechas.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {habitaciones.map((h) => (
                  <label
                    key={h.id}
                    className={`p-3 border-2 rounded-xl cursor-pointer ${
                      form.habitacion_id === String(h.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="habitacion_id"
                      value={h.id}
                      checked={form.habitacion_id === String(h.id)}
                      onChange={handleChange}
                      className="mr-2"
                    />
                    <span className="font-semibold">#{h.numero}</span> - {h.tipo}
                    <p className="text-xs text-gray-500">
                      ${Number(h.tarifa_noche).toLocaleString('es-CO')} / noche
                    </p>
                  </label>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              name="checkin_inmediato"
              checked={form.checkin_inmediato}
              onChange={handleChange}
            />
            Realizar check-in inmediato
          </label>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          {exito && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-3 py-2">
              {exito}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate('/reservas')}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium disabled:opacity-60"
            >
              {enviando ? 'Creando...' : 'Crear reserva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}