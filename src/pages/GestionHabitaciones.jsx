import { useState } from 'react'

const habitacionesIniciales = [
  { id: 1, numero: '101', tipo: 'Sencilla', descripcion: 'Cama individual', tarifa_noche: 80000, tarifa_hora: 20000, estado: 'disponible' },
  { id: 2, numero: '102', tipo: 'Doble', descripcion: 'Dos camas', tarifa_noche: 120000, tarifa_hora: 30000, estado: 'ocupada' },
  { id: 3, numero: '103', tipo: 'Suite', descripcion: 'Jacuzzi', tarifa_noche: 180000, tarifa_hora: 45000, estado: 'mantenimiento' },
]

const estados = ['disponible', 'ocupada', 'reservada', 'limpieza', 'mantenimiento']

const estadoBadge = {
  disponible: 'bg-green-100 text-green-700',
  ocupada: 'bg-red-100 text-red-700',
  reservada: 'bg-yellow-100 text-yellow-700',
  limpieza: 'bg-blue-100 text-blue-700',
  mantenimiento: 'bg-gray-200 text-gray-700',
}

export default function GestionHabitaciones() {
  const [habitaciones, setHabitaciones] = useState(habitacionesIniciales)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    numero: '',
    tipo: '',
    descripcion: '',
    tarifa_noche: '',
    tarifa_hora: '',
    estado: 'disponible',
  })

  const abrirNueva = () => {
    setEditando(null)
    setError('')
    setForm({ numero: '', tipo: '', descripcion: '', tarifa_noche: '', tarifa_hora: '', estado: 'disponible' })
    setMostrarForm(true)
  }

  const abrirEditar = (h) => {
    setEditando(h.id)
    setError('')
    setForm({ ...h })
    setMostrarForm(true)
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const guardar = (e) => {
    e.preventDefault()
    if (Number(form.tarifa_noche) <= 0 || Number(form.tarifa_hora) <= 0) {
      setError('Las tarifas deben ser mayores a 0')
      return
    }
    setError('')
    if (editando) {
      setHabitaciones(habitaciones.map((h) => (h.id === editando ? { ...form, id: h.id } : h)))
    } else {
      const nuevoId = Math.max(...habitaciones.map((h) => h.id), 0) + 1
      setHabitaciones([...habitaciones, { ...form, id: nuevoId }])
    }
    setMostrarForm(false)
  }

  const eliminar = (id) => {
    if (window.confirm('¿Eliminar esta habitación?')) {
      setHabitaciones(habitaciones.filter((h) => h.id !== id))
    }
  }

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
              <select name="estado" value={form.estado} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                {estados.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>

            {error && (
              <div className="sm:col-span-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div className="sm:col-span-2 flex gap-2 justify-end">
              <button type="button" onClick={() => setMostrarForm(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700">
                Cancelar
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium">
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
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
            {habitaciones.map((h) => (
              <tr key={h.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-semibold">#{h.numero}</td>
                <td className="px-4 py-3">{h.tipo}</td>
                <td className="px-4 py-3">${Number(h.tarifa_noche).toLocaleString('es-CO')}</td>
                <td className="px-4 py-3">${Number(h.tarifa_hora).toLocaleString('es-CO')}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${estadoBadge[h.estado]}`}>
                    {h.estado}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => abrirEditar(h)} className="text-blue-600 hover:underline">Editar</button>
                  <button onClick={() => eliminar(h.id)} className="text-red-600 hover:underline">Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}