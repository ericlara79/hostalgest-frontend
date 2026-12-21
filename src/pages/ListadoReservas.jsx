import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'

const reservasMock = [
  { id: 1, codigo: 'RES-001', huesped: 'Juan Pérez', documento: '12345678', habitacion: '101', fecha_inicio: '2026-12-21T14:00', fecha_fin: '2026-12-22T12:00', tipo_tarifa: 'noche', total: 80000, estado: 'confirmada', origen: 'web' },
  { id: 2, codigo: 'RES-002', huesped: 'María López', documento: '87654321', habitacion: '102', fecha_inicio: '2026-12-21T10:00', fecha_fin: '2026-12-21T18:00', tipo_tarifa: 'hora', total: 60000, estado: 'en_curso', origen: 'mostrador' },
  { id: 3, codigo: 'RES-003', huesped: 'Carlos Ruiz', documento: '11223344', habitacion: '103', fecha_inicio: '2026-12-22T14:00', fecha_fin: '2026-12-23T12:00', tipo_tarifa: 'noche', total: 180000, estado: 'pendiente', origen: 'web' },
  { id: 4, codigo: 'RES-004', huesped: 'Ana Torres', documento: '44332211', habitacion: '104', fecha_inicio: '2026-12-20T14:00', fecha_fin: '2026-12-21T12:00', tipo_tarifa: 'noche', total: 120000, estado: 'finalizada', origen: 'mostrador' },
  { id: 5, codigo: 'RES-005', huesped: 'Pedro Gómez', documento: '55667788', habitacion: '105', fecha_inicio: '2026-12-25T14:00', fecha_fin: '2026-12-26T12:00', tipo_tarifa: 'noche', total: 80000, estado: 'cancelada', origen: 'web' },
]

const estadoBadge = {
  pendiente: 'bg-gray-100 text-gray-700',
  confirmada: 'bg-blue-100 text-blue-700',
  en_curso: 'bg-green-100 text-green-700',
  finalizada: 'bg-purple-100 text-purple-700',
  cancelada: 'bg-red-100 text-red-700',
}

export default function ListadoReservas() {
  const [reservas] = useState(reservasMock)
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroTexto, setFiltroTexto] = useState('')

  const filtradas = useMemo(() => {
    return reservas.filter((r) => {
      const coincideEstado = !filtroEstado || r.estado === filtroEstado
      const texto = filtroTexto.toLowerCase()
      const coincideTexto =
        !texto ||
        r.codigo.toLowerCase().includes(texto) ||
        r.huesped.toLowerCase().includes(texto) ||
        r.documento.includes(texto) ||
        r.habitacion.includes(texto)
      return coincideEstado && coincideTexto
    })
  }, [reservas, filtroEstado, filtroTexto])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reservas</h1>
          <p className="text-gray-500 text-sm">Listado y filtros de reservas del establecimiento</p>
        </div>
        <Link
          to="/reservas/nueva"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg"
        >
          + Nueva reserva
        </Link>
      </div>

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
            {filtradas.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono font-semibold">{r.codigo}</td>
                <td className="px-4 py-3">
                  <div>{r.huesped}</div>
                  <div className="text-xs text-gray-400">{r.documento}</div>
                </td>
                <td className="px-4 py-3">#{r.habitacion}</td>
                <td className="px-4 py-3">{r.fecha_inicio.replace('T', ' ')}</td>
                <td className="px-4 py-3">{r.fecha_fin.replace('T', ' ')}</td>
                <td className="px-4 py-3 font-semibold">${r.total.toLocaleString('es-CO')}</td>
                <td className="px-4 py-3 capitalize">{r.origen}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${estadoBadge[r.estado]}`}>
                    {r.estado.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/reservas/${r.id}`} className="text-blue-600 hover:underline">
                    Ver detalle
                  </Link>
                </td>
              </tr>
            ))}
            {filtradas.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center text-gray-400 py-6">
                  No hay reservas que coincidan con los filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}