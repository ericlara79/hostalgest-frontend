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

## 2026-12-28 — Despliegue en producción e integración final

- Se desplegó el frontend en **Vercel** con la URL pública:
  `https://hostalgest-frontend.vercel.app`
- Se conectó el frontend al backend en producción:
  `https://hostalgest.duckdns.org/api`
- Se configuró la variable de entorno `FRONTEND_URL` en el backend para permitir CORS desde el dominio de Vercel.
- Se configuró `VITE_API_URL` en Vercel apuntando al backend público.
- Se agregó `vercel.json` con rewrites para las rutas SPA (`/login`, `/dashboard`, etc.).
- Se corrigió el payload de la reserva pública: el backend espera los datos del huésped anidados dentro de un objeto `huesped`.
- Se verificó el flujo completo en producción:
  - Login con Sanctum.
  - Mapa de habitaciones con datos reales.
  - Gestión de habitaciones y usuarios.
  - Reserva desde mostrador y reserva pública (código `HG-FUSRD2`).
  - Consulta de reserva por código.
  - Check-in y check-out con cambio automático a `limpieza`.
  - Caja y reportes con ingresos automáticos y registro de gastos.

## 2026-12-29 — Suite de pruebas Postman (QA)

- Se amplió la colección de Postman a **26 requests** cubriendo todos los módulos (Auth, Habitaciones, Huéspedes, Reservas, Caja, Usuarios) y todos los métodos HTTP (GET, POST, PUT, PATCH, DELETE) con casos de éxito y error.
- Se configuraron scripts de test automáticos en Postman con variables dinámicas (habitación, huésped, fechas y email únicos) y se ejecutó la suite completa con el Collection Runner: **27 tests pasados, 0 errores**.
- Se agregaron pruebas unitarias de frontend con Vitest (8 pruebas: `errorHelper` y `ProtectedRoute`).
- Se confirmó con el compañero que el backend quedó desplegado en **Amazon EC2 (AWS Free Tier)**.

## Pendientes

- Pruebas unitarias/integración en backend con PHPUnit (mínimo 4) — pendiente del compañero.
- Confirmar que `FRONTEND_URL` en el `.env` del servidor EC2 esté con `https://hostalgest-frontend.vercel.app` y que la URL `https://hostalgest.duckdns.org` apunte al EC2.
- Obtener capturas de la consola AWS EC2 (instancia, grupo de seguridad, IP) para el informe.
- Capturas responsivas (móvil/tablet) y matriz de casos de prueba para el informe.
- Documentación de endpoints (Swagger/OpenAPI o tabla descriptiva) para el informe.
- Video Pitch de sustentación (máx. 5 min, ambos integrantes en cámara, demo en vivo y ejecución de pruebas).
- Informe PDF consolidado con los 8 puntos del formato ACA.