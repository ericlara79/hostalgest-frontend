import { describe, it, expect } from 'vitest'
import { extraerMensajeError } from '../api/errorHelper'

describe('extraerMensajeError', () => {
  it('extrae el primer error de validación 422 de Laravel', () => {
    const err = {
      response: {
        data: {
          message: 'The given data was invalid.',
          errors: {
            estado: ['The selected estado is invalid.'],
          },
        },
      },
    }
    expect(extraerMensajeError(err)).toBe('The selected estado is invalid.')
  })

  it('usa el message general si no hay errors', () => {
    const err = {
      response: {
        data: {
          message: 'No autorizado',
        },
      },
    }
    expect(extraerMensajeError(err)).toBe('No autorizado')
  })

  it('usa fallback si no hay response', () => {
    const err = { message: 'Network Error' }
    expect(extraerMensajeError(err, 'Error genérico')).toBe('Network Error')
  })

  it('usa fallback si no hay datos', () => {
    expect(extraerMensajeError({}, 'Fallback')).toBe('Fallback')
  })
})