import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navItems = [
    { path: '/dashboard', label: 'Mapa de Habitaciones' },
    { path: '/reservas', label: 'Reservas' },
    ...(user?.rol === 'admin' ? [
      { path: '/habitaciones', label: 'Habitaciones' },
      { path: '/usuarios', label: 'Usuarios' },
      { path: '/caja', label: 'Caja y Reportes' },
    ] : []),
  ]

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 text-white flex flex-col">
        <div className="p-5 border-b border-slate-700">
          <h1 className="text-xl font-bold">HostalGest</h1>
          <p className="text-xs text-slate-400 mt-1">Gestión de Hostales</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition ${
                location.pathname === item.path
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        {/* Navbar */}
        <header className="bg-white shadow-sm px-6 py-3 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Bienvenido,</p>
            <p className="font-semibold text-gray-800">
              {user?.nombre || user?.name || 'Usuario'}{' '}
              <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase">
                {user?.rol}
              </span>
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            Cerrar sesión
          </button>
        </header>

        {/* Contenido de la vista */}
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}