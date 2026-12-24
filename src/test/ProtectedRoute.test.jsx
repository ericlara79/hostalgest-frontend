import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import * as AuthContext from '../context/AuthContext'

// Mock del hook useAuth
vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

describe('ProtectedRoute', () => {
  it('muestra Cargando mientras loading es true', () => {
    AuthContext.useAuth.mockReturnValue({ user: null, loading: true })
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Contenido</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.getByText('Cargando...')).toBeInTheDocument()
  })

  it('redirige a /login si no hay usuario', () => {
    AuthContext.useAuth.mockReturnValue({ user: null, loading: false })
    render(
      <MemoryRouter initialEntries={['/privado']}>
        <ProtectedRoute>
          <div>Contenido</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.queryByText('Contenido')).not.toBeInTheDocument()
  })

  it('muestra 403 si el rol no está permitido', () => {
    AuthContext.useAuth.mockReturnValue({
      user: { rol: 'recepcion' },
      loading: false,
    })
    render(
      <MemoryRouter>
        <ProtectedRoute roles={['admin']}>
          <div>Contenido</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.getByText(/403/)).toBeInTheDocument()
  })

  it('muestra el contenido si el usuario y rol son válidos', () => {
    AuthContext.useAuth.mockReturnValue({
      user: { rol: 'admin' },
      loading: false,
    })
    render(
      <MemoryRouter>
        <ProtectedRoute roles={['admin']}>
          <div>Contenido</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.getByText('Contenido')).toBeInTheDocument()
  })
})