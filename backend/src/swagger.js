const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'PetCare API REST',
    version: '1.0.0',
    description:
      'API RESTful de gestión veterinaria PetCare desarrollada con Node.js, Express y SQLite. Incluye gestión de usuarios, mascotas y reservas con detección de conflictos de horario.'
  },
  servers: [{ url: 'https://petcare-web-app.onrender.com', description: 'Servidor en producción (Render)' }],
  tags: [
    { name: 'Autenticación', description: 'Registro e inicio de sesión de propietarios' },
    { name: 'Mascotas', description: 'CRUD de mascotas asociadas a cada propietario' },
    { name: 'Reservas', description: 'Agenda de citas veterinarias y confirmaciones' }
  ],
  paths: {
    '/api/auth/registro': {
      post: {
        tags: ['Autenticación'],
        summary: 'Registrar un nuevo propietario',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nombre', 'correo', 'telefono', 'password'],
                properties: {
                  nombre: { type: 'string', example: 'Laura Mendoza' },
                  correo: { type: 'string', example: 'laura@correo.com' },
                  telefono: { type: 'string', example: '3159876543' },
                  password: { type: 'string', example: '123456' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Usuario registrado exitosamente' },
          400: { description: 'Datos inválidos o incompletos' },
          409: { description: 'El correo ya se encuentra registrado' }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Autenticación'],
        summary: 'Iniciar sesión en PetCare',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['correo', 'password'],
                properties: {
                  correo: { type: 'string', example: 'demo@petcare.com' },
                  password: { type: 'string', example: '123456' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Inicio de sesión exitoso' },
          401: { description: 'Credenciales incorrectas' }
        }
      }
    },
    '/api/mascotas': {
      get: {
        tags: ['Mascotas'],
        summary: 'Listar todas las mascotas (opcionalmente filtradas por usuarioId)',
        parameters: [
          {
            name: 'usuarioId',
            in: 'query',
            schema: { type: 'integer' },
            description: 'Filtra las mascotas pertenecientes a un propietario'
          }
        ],
        responses: { 200: { description: 'Listado de mascotas' } }
      },
      post: {
        tags: ['Mascotas'],
        summary: 'Registrar una nueva mascota',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nombre', 'especie', 'raza', 'edad', 'usuarioId'],
                properties: {
                  nombre: { type: 'string', example: 'Rocky' },
                  especie: { type: 'string', example: 'Perro' },
                  raza: { type: 'string', example: 'Beagle' },
                  edad: { type: 'integer', example: 4 },
                  usuarioId: { type: 'integer', example: 1 }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Mascota creada' },
          400: { description: 'Campos inválidos' },
          404: { description: 'Usuario no encontrado' }
        }
      }
    },
    '/api/mascotas/{id}': {
      delete: {
        tags: ['Mascotas'],
        summary: 'Eliminar una mascota por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Mascota eliminada' },
          404: { description: 'Mascota no encontrada' }
        }
      }
    },
    '/api/reservas': {
      get: {
        tags: ['Reservas'],
        summary: 'Listar reservas veterinarias',
        parameters: [
          {
            name: 'usuarioId',
            in: 'query',
            schema: { type: 'integer' },
            description: 'Filtra las reservas de un propietario'
          }
        ],
        responses: { 200: { description: 'Listado de reservas' } }
      },
      post: {
        tags: ['Reservas'],
        summary: 'Crear una nueva reserva con validación de disponibilidad',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['mascotaId', 'usuarioId', 'servicio', 'veterinario', 'fecha', 'hora'],
                properties: {
                  mascotaId: { type: 'integer', example: 1 },
                  usuarioId: { type: 'integer', example: 1 },
                  servicio: { type: 'string', example: 'Consulta general' },
                  veterinario: { type: 'string', example: 'Dra. Camila Rojas' },
                  fecha: { type: 'string', example: '2026-12-10' },
                  hora: { type: 'string', example: '11:00' },
                  notas: { type: 'string', example: 'Control preventivo' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Reserva confirmada' },
          400: { description: 'Datos incompletos' },
          409: { description: 'Conflicto de horario con el veterinario seleccionado' }
        }
      }
    },
    '/api/reservas/{id}': {
      get: {
        tags: ['Reservas'],
        summary: 'Consultar el detalle de una reserva para la pantalla de confirmación',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detalle completo de la reserva' },
          404: { description: 'Reserva no encontrada' }
        }
      },
      patch: {
        tags: ['Reservas'],
        summary: 'Cancelar o actualizar el estado de una reserva',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { estado: { type: 'string', example: 'CANCELADA' } }
              }
            }
          }
        },
        responses: {
          200: { description: 'Estado actualizado' },
          404: { description: 'Reserva no encontrada' }
        }
      }
    }
  }
};

module.exports = swaggerSpec;
