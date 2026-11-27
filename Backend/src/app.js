require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const providerRegistry = require('./services/ai/ProviderRegistry');

// Validate config on startup
config.validate();

// Initialize AI Provider Registry with server API keys
providerRegistry.initialize({
  gemini: process.env.NANO_BANANA_API_KEY,
  openai: process.env.OPENAI_API_KEY,
  anthropic: process.env.ANTHROPIC_API_KEY
});

const app = express();

// ── Security Headers ──────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// ── CORS — allow frontend URL and Vercel preview deployments ───────────────────
const allowedOrigins = [
  config.frontendUrl,
  'https://n-banana-ai.vercel.app',
  ...(process.env.ADDITIONAL_ORIGINS?.split(',') || [])
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// ── Body Parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(require('cookie-parser')());

// ── Request Logging ───────────────────────────────────────────
app.use(requestLogger);

// ── Routes ────────────────────────────────────────────────────
app.use('/api', require('./routes/index'));

// ── Health Check ──────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'NanoBanana AI', timestamp: new Date().toISOString() });
});

// ── Global Error Handler (must be last) ───────────────────────
app.use(errorHandler);

module.exports = app;
