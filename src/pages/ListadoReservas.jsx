import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { listarReservas } from '../api/reservas'
import { extraerMensajeError } from '../api/errorHelper'

const estadoBadge = {
  pendiente: 'bg-gray-100 text-gray-700',
  confirmada: 'bg-blue-100 text-blue-700',
  en_curso: 'bg-green-100 text-green-700',
  finalizada: 'bg-purple-100 text-purple-700',
  cancelada: 'bg-red-100 text-red-700',
}

export default function ListadoReservas() {
  const [reservas, setReservas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroTexto, setFiltroTexto] = useState('')

  const cargarReservas = async () => {
    setCargando(true)
    setError('')
    try {
      const res = await listarReservas()
      const data = Array.isArray(res.data) ? res.data : res.data.data || []
      setReservas(data)
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudieron cargar las reservas'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarReservas()
  }, [])

  const filtradas = useMemo(() => {
    return reservas.filter((r) => {
      const coincideEstado = !filtroEstado || r.estado === filtroEstado
      const texto = filtroTexto.toLowerCase()

      // Dependiendo de cómo devuelva el backend la relación, puede venir:
      // r.huesped?.nombre, r.huesped_nombre, r.huesped (string), etc.
      const huespedNombre = (
        r.huesped?.nombre ||
        r.huesped_nombre ||
        (typeof r.huesped === 'string' ? r.huesped : '') ||
        ''
      ).toLowerCase()

      const huespedDoc = String(
        r.huesped?.documento || r.documento || ''
      )

      const habitacionNumero = String(
        r.habitacion?.numero || r.habitacion_numero || r.habitacion_id || ''
      )

      const coincideTexto =
        !texto ||
        String(r.codigo || '').toLowerCase().includes(texto) ||
        huespedNombre.includes(texto) ||
        huespedDoc.includes(texto) ||
        habitacionNumero.includes(texto)

      return coincideEstado && coincideTexto
    })
  }, [reservas, filtroEstado, filtroTexto])

  const getHuespedNombre = (r) =>
    r.huesped?.nombre || r.huesped_nombre || (typeof r.huesped === 'string' ? r.huesped : '—')

  const getHuespedDoc = (r) => r.huesped?.documento || r.documento || ''

  const getHabitacionNumero = (r) =>
    r.habitacion?.numero || r.habitacion_numero || r.habitacion_id || '—'

  const formatearFecha = (f) => (f ? String(f).replace('T', ' ').slice(0, 16) : '—')

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reservas</h1>
          <p className="text-gray-500 text-sm">Listado y filtros de reservas del establecimiento</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={cargarReservas}
            disabled={cargando}
            className="bg-slate-800 hover:bg-slate-900 text-white font-medium px-4 py-2 rounded-lg disabled:opacity-60"
          >
            {cargando ? 'Cargando...' : 'Actualizar'}
          </button>
          <Link
            to="/reservas/nueva"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg"
          >
            + Nueva reserva
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap gap-3">
        <input
          value={filtroTexto}
          onChange={(e) => setFiltroTexto(e.target.value)}
          placeholder="Buscar por código, huésped, documento o habitación..."
          className="flex-1 min-w-[240px] px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        >
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="confirmada">Confirmada</option>
          <option value="en_curso">En curso</option>
          <option value="finalizada">Finalizada</option>
          <option value="cancelada">Cancelada</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3">Código</th>
              <th className="text-left px-4 py-3">Huésped</th>
              <th className="text-left px-4 py-3">Habitación</th>
              <th className="text-left px-4 py-3">Inicio</th>
              <th className="text-left px-4 py-3">Fin</th>
              <th className="text-left px-4 py-3">Total</th>
              <th className="text-left px-4 py-3">Origen</th>
              <th className="text-left px-4 py-3">Estado</th>
              <th className="text-right px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {cargando ? (
              <tr>
                <td colSpan={9} className="text-center text-gray-400 py-6">Cargando reservas...</td>
              </tr>
            ) : filtradas.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center text-gray-400 py-6">
                  No hay reservas que coincidan con los filtros.
                </td>
              </tr>
            ) : (
              filtradas.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-semibold">{r.codigo}</td>
                  <td className="px-4 py-3">
                    <div>{getHuespedNombre(r)}</div>
                    <div className="text-xs text-gray-400">{getHuespedDoc(r)}</div>
                  </td>
                  <td className="px-4 py-3">#{getHabitacionNumero(r)}</td>
                  <td className="px-4 py-3">{formatearFecha(r.fecha_inicio)}</td>
                  <td className="px-4 py-3">{formatearFecha(r.fecha_fin)}</td>
                  <td className="px-4 py-3 font-semibold">${Number(r.total || 0).toLocaleString('es-CO')}</td>
                  <td className="px-4 py-3 capitalize">{r.origen || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${estadoBadge[r.estado] || 'bg-gray-100 text-gray-700'}`}>
                      {String(r.estado || '').replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/reservas/${r.id}`} className="text-blue-600 hover:underline">
                      Ver detalle
                    </Link>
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