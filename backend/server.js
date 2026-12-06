// FitTrack Pro API
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const workoutRoutes = require('./routes/workouts');
const progressRoutes = require('./routes/progress');

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser clients and explicitly configured browser origins only.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
}));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => res.json({ message: 'FitTrack Pro API Running!' }));
app.get('/health', (req, res) => res.json({
  status: mongoose.connection.readyState === 1 ? 'ok' : 'starting',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
}));

app.use('/api/auth', authRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/progress', progressRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? 'Internal server error' : err.message });
});

async function start() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required. Configure a MongoDB connection string.');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required. Configure a strong secret.');
  }
  await mongoose.connect(process.env.MONGO_URI);
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`FitTrack Pro API listening on port ${port}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('FitTrack Pro failed to start:', error.message);
    process.exit(1);
  });
}

module.exports = { app, start };
