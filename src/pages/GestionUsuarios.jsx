import { useState } from 'react'

const usuariosIniciales = [
  { id: 1, nombre: 'Kevin Medina', email: 'admin@hostalgest.test', rol: 'admin', activo: true },
  { id: 2, nombre: 'Laura Gómez', email: 'recepcion@hostalgest.test', rol: 'recepcion', activo: true },
  { id: 3, nombre: 'Carlos Ruiz', email: 'carlos@hostalgest.test', rol: 'recepcion', activo: false },
]

const roles = ['admin', 'recepcion']

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState(usuariosIniciales)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'recepcion',
    activo: true,
  })

  const abrirNuevo = () => {
    setEditando(null)
    setForm({ nombre: '', email: '', password: '', rol: 'recepcion', activo: true })
    setMostrarForm(true)
  }

  const abrirEditar = (u) => {
    setEditando(u.id)
    setForm({ nombre: u.nombre, email: u.email, password: '', rol: u.rol, activo: u.activo })
    setMostrarForm(true)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const guardar = (e) => {
    e.preventDefault()
    if (editando) {
      setUsuarios(
        usuarios.map((u) =>
          u.id === editando
            ? { ...u, nombre: form.nombre, email: form.email, rol: form.rol, activo: form.activo }
            : u
        )
      )
    } else {
      const nuevoId = Math.max(...usuarios.map((u) => u.id), 0) + 1
      setUsuarios([...usuarios, { ...form, id: nuevoId, activo: true }])
    }
    setMostrarForm(false)
  }

  const toggleActivo = (id) => {
    setUsuarios(usuarios.map((u) => (u.id === id ? { ...u, activo: !u.activo } : u)))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h1>
          <p className="text-gray-500 text-sm">Administra administradores y recepcionistas</p>
        </div>
        <button
          onClick={abrirNuevo}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg"
        >
          + Nuevo usuario
        </button>
      </div>

      {mostrarForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">{editando ? 'Editar usuario' : 'Nuevo usuario'}</h2>
          <form onSubmit={guardar} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            {!editando && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                <input type="password" name="password" value={form.password} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
              <select name="rol" value={form.rol} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                {roles.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            {editando && (
              <div className="flex items-center gap-2 sm:col-span-2">
                <input type="checkbox" name="activo" checked={form.activo} onChange={handleChange} className="w-4 h-4" />
                <label className="text-sm text-gray-700">Usuario activo</label>
              </div>
            )}
            <div className="sm:col-span-2 flex gap-2 justify-end">
              <button type="button" onClick={() => setMostrarForm(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium">Guardar</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3">Nombre</th>
              <th className="text-left px-4 py-3">Correo</th>
              <th className="text-left px-4 py-3">Rol</th>
              <th className="text-left px-4 py-3">Estado</th>
              <th className="text-right px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {usuarios.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-semibold">{u.nombre}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 capitalize">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.rol === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {u.rol}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => abrirEditar(u)} className="text-blue-600 hover:underline">Editar</button>
                  <button onClick={() => toggleActivo(u.id)} className="text-red-600 hover:underline">
                    {u.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}