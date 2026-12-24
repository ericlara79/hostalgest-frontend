# Bitácora del proyecto HostalGest (Frontend)

Proyecto de Ingeniería Web (ACA). Este documento resume el proceso de construcción del frontend para dejar trazabilidad del trabajo realizado.

## 2026-12-21 — Scaffolding y autenticación
- Se creó el repositorio `hostalgest-frontend` con Vite + React + Tailwind v4.
- Se instalaron `react-router-dom`, `axios` y `@tailwindcss/vite`.
- Se definió la arquitectura de carpetas: `api/`, `components/`, `context/`, `pages/`.
- Se implementó `AuthContext` con persistencia en `localStorage` y validación con `/api/me`.
- Se creó `Login` conectado a `POST /api/login` y `ProtectedRoute` por rol.
- Se creó la PR #1 en el backend para habilitar CORS desde `http://localhost:5173`.

## 2026-12-22 — Vistas y servicios API
- Se crearon los servicios de API por módulo (`auth`, `habitaciones`, `reservas`, `huespedes`, `caja`, `usuarios`).
- Se implementaron las 10 vistas del SRS con datos mock iniciales.
- Se agregó `Layout` con navbar, sidebar y cierre de sesión.
- Se añadieron validaciones de formularios (fechas invertidas, montos negativos).
- Se creó `errorHelper.js` para mostrar errores 422/409 de Laravel.
- Se implementó temporizador de tarifa por hora (RF-33) y exportación CSV (RF-40).
- Se actualizó README y `.env.example`.

## 2026-12-23 — Integración local con backend
- Se clonó el backend de Laravel y se levantó localmente con Laragon + MySQL.
- Se conectaron al backend real: `Dashboard`, `GestionHabitaciones`, `ListadoReservas`, `NuevaReserva`, `DetalleReserva`, `ReservaPublica` y `ConsultaReserva`.
- Se ajustó `GestionHabitaciones` para respetar las transiciones manuales de estado permitidas por RF-09.
- Se probó el flujo completo de reserva: crear → check-in → check-out → cambio automático de habitación a `limpieza`.

## 2026-12-24 — Caja, usuarios, pruebas y documentación
- Se actualizó el backend local con los controladores `CajaController` y `UsuarioController`.
- Se conectaron al backend real `CajaReportes` (movimientos, registro de gastos y exportación CSV) y `GestionUsuarios` (listado, creación, edición y activación/desactivación).
- Se formatearon las fechas de los movimientos de caja a formato local (`es-CO`).
- Se confirmó que el check-out registra automáticamente el ingreso en caja (RF-34).
- Se configuró **Vitest + React Testing Library** y se agregaron 8 pruebas unitarias (`errorHelper` y `ProtectedRoute`).
- Se actualizó la documentación (`README.md`, `.env.example`, `Docs/BITACORA.md`).

## Pendientes
- Despliegue del frontend (Vercel/Netlify) y del backend (servicio gratuito).
- Revisión final contra el SRS antes de la entrega.