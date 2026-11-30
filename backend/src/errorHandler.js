// Clase de error personalizada para diferenciar errores controlados de fallos internos
class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

// Middleware para rutas no encontradas (404)
function notFoundHandler(req, res, next) {
  next(new AppError(`La ruta '${req.originalUrl}' no existe en la API.`, 404));
}

// Middleware global de deteccion y formato estandarizado de errores
function globalErrorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor.';
  let details = err.details || null;

  // Error de sintaxis JSON en el cuerpo de la peticion
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'El cuerpo JSON enviado tiene un formato invalido.';
  }

  // Error de restriccion de unicidad en base de datos SQLite
  if (message.includes('UNIQUE constraint failed')) {
    statusCode = 409;
    message = 'Ya existe un registro con ese dato unico (por ejemplo, el correo electronico).';
  }

  console.error(`[ERROR ${statusCode}] ${req.method} ${req.originalUrl} -> ${message}`);

  res.status(statusCode).json({
    ok: false,
    timestamp: new Date().toISOString(),
    status: statusCode,
    path: req.originalUrl,
    message,
    details
  });
}

module.exports = { AppError, notFoundHandler, globalErrorHandler };
