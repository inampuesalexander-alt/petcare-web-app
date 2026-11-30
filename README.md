# PetCare — Aplicación Web Full-Stack (Node.js + ReactJS)

Proyecto web desarrollado para la asignatura **Electiva - Desarrollo de Aplicaciones Web (Actividad 4)**, basado en el flujo de pantallas de `petcare-mvp` (Inicio, Login, Registro, Perfil, Reserva y Confirmación).

## Estructura del Proyecto

```text
petcare-simple/
├── backend/    # API REST con Express + SQLite + Swagger + Manejo de Errores
└── frontend/   # Aplicación SPA con ReactJS + Vite + Axios + Context API + Hooks
```

## Requisitos Previos

- **Node.js 18 o superior** (incluye `npm`).

## Cómo Ejecutar el Proyecto

### 1. Iniciar el Back-end (Puerto 4000)
```bash
cd backend
npm install
npm start
```
- **API REST:** `http://localhost:4000/api`
- **Swagger UI:** `http://localhost:4000/api-docs`

### 2. Iniciar el Front-end (Puerto 5173)
En otra terminal:
```bash
cd frontend
npm install
npm run dev
```
- **Aplicación Web:** `http://localhost:5173`

## Usuario de Prueba Precargado
- **Correo:** `demo@petcare.com`
- **Contraseña:** `123456`
