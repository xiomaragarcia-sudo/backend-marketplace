const express = require('express');
const cors = require('cors');
require('dotenv').config();
const productsRouter = require('./routes/products');
const categoriesRouter = require('./routes/categories');
const authRouter = require('./routes/auth');

const app = express();

// CORS: dominios permitidos (frontend local + frontend en Vercel)
// CORS_ORIGINS acepta varios dominios separados por coma
const allowedOrigins = [
  'http://localhost:3000',
  ...(process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean)
];

app.use(cors({
  origin: (origin, callback) => {
    // Peticiones sin origin (curl, Postman, servidor de Next.js) se permiten
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`Origen no permitido por CORS: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Rutas
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/products', productsRouter);

// Ruta raíz
app.get('/', (req, res) => {
  res.json({ message: 'API E-commerce funcionando', cors: allowedOrigins });
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores (incluye rechazos de CORS)
app.use((err, req, res, next) => {
  const status = err.message && err.message.startsWith('Origen no permitido') ? 403 : 500;
  res.status(status).json({ success: false, message: err.message, data: null });
});

module.exports = app;
