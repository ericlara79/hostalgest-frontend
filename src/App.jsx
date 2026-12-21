import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ReservaPublica from './pages/ReservaPublica'
import ConsultaReserva from './pages/ConsultaReserva'
import GestionHabitaciones from './pages/GestionHabitaciones'

function Placeholder({ title }) {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
      <p className="text-gray-500 mt-2">Módulo en construcción...</p>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/reservar" element={<ReservaPublica />} />
          <Route path="/consulta" element={<ConsultaReserva />} />
          <Route
            element={
              <ProtectedRoute roles={['admin', 'recepcion']}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/reservas" element={<Placeholder title="Reservas" />} />
            <Route path="/habitaciones" element={<GestionHabitaciones />} />
            <Route path="/usuarios" element={<Placeholder title="Gestión de Usuarios" />} />
            <Route path="/caja" element={<Placeholder title="Caja y Reportes" />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}