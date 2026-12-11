const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const { initDb } = require('./db');
const routes = require('./routes');
const swaggerSpec = require('./swagger');
const { notFoundHandler, globalErrorHandler } = require('./errorHandler');

const PORT = process.env.PORT || 4000;
const app = express();

// Middlewares base
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://petcare-web-app-phi.vercel.app'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Documentacion interactiva Swagger / OpenAPI 3
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Ruta raiz informativa
app.get('/', (_req, res) => {
  res.json({
    app: 'PetCare API REST',
    status: 'OK',
    swagger: `http://localhost:${PORT}/api-docs`
  });
});

// Endpoints de la aplicacion
app.use('/api', routes);

// Deteccion centralizada de errores (404 y excepciones globales)
app.use(notFoundHandler);
app.use(globalErrorHandler);

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor PetCare activo en: http://localhost:${PORT}`);
      console.log(`Documentacion Swagger UI:  http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((err) => {
    console.error('Error critico al iniciar la base de datos:', err);
    process.exit(1);
  });
