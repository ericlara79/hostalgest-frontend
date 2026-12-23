import { useState, useEffect } from 'react'
import {
  listarHabitaciones,
  crearHabitacion,
  editarHabitacion,
  eliminarHabitacion,
  cambiarEstadoHabitacion,
} from '../api/habitaciones'
import { extraerMensajeError } from '../api/errorHelper'

// Transiciones manuales permitidas según RF-09 del SRS
const transicionesManuales = {
  disponible: ['mantenimiento'],
  limpieza: ['disponible'],
  mantenimiento: ['disponible'],
  reservada: [],
  ocupada: [],
}

const estadoBadge = {
  disponible: 'bg-green-100 text-green-700',
  ocupada: 'bg-red-100 text-red-700',
  reservada: 'bg-yellow-100 text-yellow-700',
  limpieza: 'bg-blue-100 text-blue-700',
  mantenimiento: 'bg-gray-200 text-gray-700',
}

export default function GestionHabitaciones() {
  const [habitaciones, setHabitaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [estadoOriginal, setEstadoOriginal] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState('')
  const [errorForm, setErrorForm] = useState('')
  const [form, setForm] = useState({
    numero: '',
    tipo: '',
    descripcion: '',
    tarifa_noche: '',
    tarifa_hora: '',
    estado: 'disponible',
  })

  const cargarHabitaciones = async () => {
    setCargando(true)
    setErrorGlobal('')
    try {
      const res = await listarHabitaciones()
      const data = Array.isArray(res.data) ? res.data : res.data.data || []
      setHabitaciones(data)
    } catch (err) {
      setErrorGlobal(extraerMensajeError(err, 'No se pudieron cargar las habitaciones'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarHabitaciones()
  }, [])

  const abrirNueva = () => {
    setEditando(null)
    setEstadoOriginal(null)
    setErrorForm('')
    setForm({ numero: '', tipo: '', descripcion: '', tarifa_noche: '', tarifa_hora: '', estado: 'disponible' })
    setMostrarForm(true)
  }

  const abrirEditar = (h) => {
    setEditando(h.id)
    setEstadoOriginal(h.estado)
    setErrorForm('')
    setForm({
      numero: h.numero,
      tipo: h.tipo,
      descripcion: h.descripcion || '',
      tarifa_noche: h.tarifa_noche,
      tarifa_hora: h.tarifa_hora,
      estado: h.estado,
    })
    setMostrarForm(true)
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const guardar = async (e) => {
    e.preventDefault()
    if (Number(form.tarifa_noche) <= 0 || Number(form.tarifa_hora) <= 0) {
      setErrorForm('Las tarifas deben ser mayores a 0')
      return
    }
    setErrorForm('')
    setGuardando(true)
    try {
      const payload = {
        numero: form.numero,
        tipo: form.tipo,
        descripcion: form.descripcion,
        tarifa_noche: Number(form.tarifa_noche),
        tarifa_hora: Number(form.tarifa_hora),
      }

      if (editando) {
        // 1. Actualiza los campos generales (sin estado)
        await editarHabitacion(editando, payload)
        // 2. Si el estado cambió y la transición es manual permitida, aplica PATCH
        if (form.estado !== estadoOriginal) {
          const permitidos = transicionesManuales[estadoOriginal] || []
          if (permitidos.includes(form.estado)) {
            await cambiarEstadoHabitacion(editando, form.estado)
          } else {
            setErrorForm('Transición de estado no permitida manualmente')
            setGuardando(false)
            return
          }
        }
      } else {
        // Al crear, forzamos estado inicial disponible (los demás los pone el flujo de reservas)
        await crearHabitacion({ ...payload, estado: 'disponible' })
      }

      setMostrarForm(false)
      await cargarHabitaciones()
    } catch (err) {
      setErrorForm(extraerMensajeError(err, 'No se pudo guardar la habitación'))
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta habitación?')) return
    setErrorGlobal('')
    try {
      await eliminarHabitacion(id)
      await cargarHabitaciones()
    } catch (err) {
      setErrorGlobal(extraerMensajeError(err, 'No se pudo eliminar la habitación'))
    }
  }

  // Opciones del select: si editando, mostrar solo las transiciones permitidas + el estado actual
  const opcionesEstado = () => {
    if (!editando) return ['disponible']
    const permitidos = transicionesManuales[estadoOriginal] || []
    return [estadoOriginal, ...permitidos]
  }

  const estadoEditable = !editando || (transicionesManuales[estadoOriginal] || []).length > 0

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Habitaciones</h1>
          <p className="text-gray-500 text-sm">Administra las habitaciones y tarifas del establecimiento</p>
        </div>
        <button
          onClick={abrirNueva}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg"
        >
          + Nueva habitación
        </button>
      </div>

      {errorGlobal && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {errorGlobal}
        </div>
      )}

      {mostrarForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">{editando ? 'Editar habitación' : 'Nueva habitación'}</h2>
          <form onSubmit={guardar} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
              <input name="numero" value={form.numero} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
              <input name="tipo" value={form.tipo} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <input name="descripcion" value={form.descripcion} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tarifa por noche</label>
              <input type="number" min="1" name="tarifa_noche" value={form.tarifa_noche} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tarifa por hora</label>
              <input type="number" min="1" name="tarifa_hora" value={form.tarifa_hora} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select
                name="estado"
                value={form.estado}
                onChange={handleChange}
                disabled={!estadoEditable}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100"
              >
                {opcionesEstado().map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
              {!estadoEditable && (
                <p className="text-xs text-gray-500 mt-1">
                  El estado {estadoOriginal} solo cambia automáticamente por reserva / check-in / check-out.
                </p>
              )}
            </div>

            {errorForm && (
              <div className="sm:col-span-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
                {errorForm}
              </div>
            )}

            <div className="sm:col-span-2 flex gap-2 justify-end">
              <button type="button" onClick={() => setMostrarForm(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700" disabled={guardando}>
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium disabled:opacity-60">
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3">Número</th>
              <th className="text-left px-4 py-3">Tipo</th>
              <th className="text-left px-4 py-3">Tarifa / noche</th>
              <th className="text-left px-4 py-3">Tarifa / hora</th>
              <th className="text-left px-4 py-3">Estado</th>
              <th className="text-right px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {cargando ? (
              <tr>
                <td colSpan={6} className="text-center text-gray-400 py-6">Cargando habitaciones...</td>
              </tr>
            ) : habitaciones.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center text-gray-400 py-6">No hay habitaciones registradas.</td>
              </tr>
            ) : (
              habitaciones.map((h) => (
                <tr key={h.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold">#{h.numero}</td>
                  <td className="px-4 py-3">{h.tipo}</td>
                  <td className="px-4 py-3">${Number(h.tarifa_noche).toLocaleString('es-CO')}</td>
                  <td className="px-4 py-3">${Number(h.tarifa_hora).toLocaleString('es-CO')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${estadoBadge[h.estado] || 'bg-gray-100 text-gray-700'}`}>
                      {h.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => abrirEditar(h)} className="text-blue-600 hover:underline">Editar</button>
                    <button onClick={() => eliminar(h.id)} className="text-red-600 hover:underline">Eliminar</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}