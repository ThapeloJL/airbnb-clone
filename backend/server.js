require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const accommodationRoutes = require('./routes/accommodationRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const BookingNight = require('./models/bookingNight');
const { userLimiter } = require('./middleware/rateLimiters');

const app = express();
// Only trust X-Forwarded-* headers when TRUST_PROXY is explicitly configured.
const trustProxy = process.env.TRUST_PROXY;
if (trustProxy) {
  app.set('trust proxy', Number(trustProxy) || trustProxy);
}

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

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required');
  }

  if (process.env.NODE_ENV === 'production') {
    if (!process.env.JWT_REFRESH_SECRET) {
      throw new Error('JWT_REFRESH_SECRET is required in production');
    }
    if (corsOrigin.some((origin) => /localhost|127\.0\.0\.1/i.test(origin))) {
      throw new Error('Set CORS_ORIGIN to your production frontend origin');
    }
    if (/localhost|127\.0\.0\.1/i.test(process.env.MONGODB_URI || '')) {
      throw new Error('Set MONGODB_URI to a production database');
    }
  }

  await connectDB();
  await BookingNight.init();

  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  }));
  app.use(cors({
    origin: (origin, callback) => {
      callback(null, !origin || corsOrigin.includes(origin));
    },
    credentials: true
  }));
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Airbnb Clone API is running',
      status: 'healthy'
    });
  });

  app.use('/api/users', userLimiter, userRoutes);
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
