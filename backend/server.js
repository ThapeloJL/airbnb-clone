require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const accommodationRoutes = require('./routes/accommodationRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();
app.set('trust proxy', 1);

const PORT = process.env.PORT || 5000;
const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((item) => item.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  : [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174'
    ];

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication requests. Please try again later.'
  }
});

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required');
  }

  await connectDB();

  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  }));
  app.use(cors({ origin: corsOrigin, credentials: true }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Airbnb Clone API is running',
      status: 'healthy'
    });
  });

  app.use('/api/users', authLimiter, userRoutes);
  app.use('/api/accommodations', accommodationRoutes);
  app.use('/api/reservations', reservationRoutes);
  app.use('/api/uploads', uploadRoutes);

  const frontendDistPath = path.join(__dirname, '../frontend/dist');
  const frontendIndexPath = path.join(frontendDistPath, 'index.html');
  const serveFrontend =
    process.env.NODE_ENV === 'production' && fs.existsSync(frontendIndexPath);

  if (serveFrontend) {
    app.use(express.static(frontendDistPath));
    app.get(/^(?!\/api(?:\/|$)|\/uploads(?:\/|$)).*/, (req, res) => {
      res.sendFile(frontendIndexPath);
    });
  } else {
    app.get('/', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Airbnb Clone API is running',
        status: 'healthy'
      });
    });
  }

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: `Route not found: ${req.method} ${req.originalUrl}`
    });
  });

  app.use(require('./middleware/errorHandler'));

  app.listen(PORT, () => {
    const address =
      process.env.NODE_ENV === 'production'
        ? `port ${PORT}`
        : `http://localhost:${PORT}`;
    console.log(`Server running on ${address}`);
  });
};

startServer().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
