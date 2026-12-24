import { useState, useEffect, useMemo } from 'react'
import { listarMovimientos, registrarGasto } from '../api/caja'
import { extraerMensajeError } from '../api/errorHelper'

export default function CajaReportes() {
  const [movimientos, setMovimientos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [fechaFiltro, setFechaFiltro] = useState('')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState('')
  const [errorForm, setErrorForm] = useState('')
  const [form, setForm] = useState({
    descripcion: '',
    monto: '',
    fecha: new Date().toISOString().slice(0, 10),
  })

  const cargarMovimientos = async (fecha = fechaFiltro) => {
    setCargando(true)
    setErrorGlobal('')
    try {
      const res = await listarMovimientos(fecha || undefined)
      const data = Array.isArray(res.data) ? res.data : res.data.data || []
      setMovimientos(data)
    } catch (err) {
      setErrorGlobal(extraerMensajeError(err, 'No se pudieron cargar los movimientos'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarMovimientos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFiltrar = (e) => {
    const fecha = e.target.value
    setFechaFiltro(fecha)
    cargarMovimientos(fecha)
  }

  const resumen = useMemo(() => {
    const ingresos = movimientos
      .filter((m) => m.tipo === 'ingreso')
      .reduce((s, m) => s + Number(m.monto || 0), 0)
    const gastos = movimientos
      .filter((m) => m.tipo === 'gasto')
      .reduce((s, m) => s + Number(m.monto || 0), 0)
    return { ingresos, gastos, saldo: ingresos - gastos }
  }, [movimientos])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const guardarGasto = async (e) => {
    e.preventDefault()
    if (Number(form.monto) <= 0) {
      setErrorForm('El monto debe ser mayor a 0')
      return
    }
    setErrorForm('')
    setGuardando(true)
    try {
      await registrarGasto({
        descripcion: form.descripcion,
        monto: Number(form.monto),
        fecha: form.fecha,
      })
      setForm({ descripcion: '', monto: '', fecha: new Date().toISOString().slice(0, 10) })
      setMostrarForm(false)
      await cargarMovimientos()
    } catch (err) {
      setErrorForm(extraerMensajeError(err, 'No se pudo registrar el gasto'))
    } finally {
      setGuardando(false)
    }
  }

  const exportarCSV = () => {
    const encabezado = ['Fecha', 'Tipo', 'Descripcion', 'Monto']
    const filas = movimientos.map((m) => [
      m.fecha,
      m.tipo,
      `"${String(m.descripcion || '').replace(/"/g, '""')}"`,
      m.monto,
    ])
    const resumenFilas = [
      [],
      ['Resumen del periodo'],
      ['Ingresos', resumen.ingresos],
      ['Gastos', resumen.gastos],
      ['Saldo', resumen.saldo],
    ]
    const csv = [encabezado, ...filas, ...resumenFilas].map((f) => f.join(',')).join('\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `cierre-caja-${fechaFiltro || 'todo'}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Caja y Reportes</h1>
          <p className="text-gray-500 text-sm">Movimientos de caja, gastos y cierre diario</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => cargarMovimientos()}
            disabled={cargando}
            className="bg-slate-800 hover:bg-slate-900 text-white font-medium px-4 py-2 rounded-lg disabled:opacity-60"
          >
            {cargando ? 'Cargando...' : 'Actualizar'}
          </button>
          <button
            onClick={exportarCSV}
            className="bg-slate-700 hover:bg-slate-800 text-white font-medium px-4 py-2 rounded-lg"
          >
            Exportar CSV
          </button>
          <button
            onClick={() => { setErrorForm(''); setMostrarForm(true) }}
            className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg"
          >
            + Registrar gasto
          </button>
        </div>
      </div>

      {errorGlobal && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {errorGlobal}
        </div>
      )}

      {/* Resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-green-500">
          <p className="text-xs text-gray-500">Ingresos</p>
          <p className="text-2xl font-bold text-green-700">${resumen.ingresos.toLocaleString('es-CO')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-red-500">
          <p className="text-xs text-gray-500">Gastos</p>
          <p className="text-2xl font-bold text-red-700">${resumen.gastos.toLocaleString('es-CO')}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-blue-500">
          <p className="text-xs text-gray-500">Saldo</p>
          <p className="text-2xl font-bold text-blue-700">${resumen.saldo.toLocaleString('es-CO')}</p>
        </div>
      </div>

      {/* Filtro fecha */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-gray-700">Filtrar por fecha:</label>
        <input
          type="date"
          value={fechaFiltro}
          onChange={handleFiltrar}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        {fechaFiltro && (
          <button
            onClick={() => { setFechaFiltro(''); cargarMovimientos('') }}
            className="text-sm text-blue-600 underline"
          >
            Limpiar filtro
          </button>
        )}
      </div>

      {/* Formulario gasto */}
      {mostrarForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Registrar gasto</h2>
          <form onSubmit={guardarGasto} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <input name="descripcion" value={form.descripcion} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
              <input type="number" min="1" name="monto" value={form.monto} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
              <input type="date" name="fecha" value={form.fecha} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>

            {errorForm && (
              <div className="sm:col-span-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
                {errorForm}
              </div>
            )}

            <div className="sm:col-span-3 flex gap-2 justify-end">
              <button type="button" onClick={() => setMostrarForm(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700" disabled={guardando}>
                Cancelar
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-red-600 text-white font-medium disabled:opacity-60" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar gasto'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3">Fecha</th>
              <th className="text-left px-4 py-3">Tipo</th>
              <th className="text-left px-4 py-3">Descripción</th>
              <th className="text-right px-4 py-3">Monto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {cargando ? (
              <tr>
                <td colSpan={4} className="text-center text-gray-400 py-6">Cargando movimientos...</td>
              </tr>
            ) : movimientos.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-gray-400 py-6">
                  No hay movimientos para esta fecha.
                </td>
              </tr>
            ) : (
              movimientos.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {m.fecha ? new Date(m.fecha).toLocaleString('es-CO') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${m.tipo === 'ingreso' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {m.tipo}
                    </span>
                  </td>
                  <td className="px-4 py-3">{m.descripcion}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${m.tipo === 'ingreso' ? 'text-green-700' : 'text-red-700'}`}>
                    {m.tipo === 'ingreso' ? '+' : '-'}${Number(m.monto || 0).toLocaleString('es-CO')}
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