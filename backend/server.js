const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const featureRoutes = require('./routes/featureRoutes');
const taskRoutes = require('./routes/taskRoutes');
const adminRoutes = require('./routes/adminRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const geminiService = require('./services/geminiService');

const app = express();

const frontendOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: process.env.NODE_ENV === 'production' ? frontendOrigin : true,
    credentials: true,
  })
);

// Stripe webhook must receive the raw body (before express.json)
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payment/webhook') {
    return express.raw({ type: 'application/json' })(req, res, next);
  }
  next();
});

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    name: 'AI Notes Assistant API',
    version: '1.0.0',
    health: '/api/health',
    docs: 'Mount frontend at http://localhost:5173 for the web app.',
  });
});

app.get('/api/health', (req, res) => {
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY || process.env.BLACKBOX_API_KEY);
  const hasSiliconFlow = Boolean(process.env.SILICONFLOW_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY);
  const aiOk = geminiService.isAiConfigured();
  res.json({
    ok: true,
    /** @deprecated use aiKeyConfigured — true if OpenAI/Gemini/SiliconFlow is set */
    openaiKeyConfigured: aiOk,
    aiKeyConfigured: aiOk,
    providers: { openai: hasOpenAI, siliconflow: hasSiliconFlow, gemini: hasGemini },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/features', featureRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payment', paymentRoutes);

app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'Not found' });
  }
  res.status(404).json({ message: 'Not found' });
});

// centralized error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY || process.env.BLACKBOX_API_KEY);
  const hasSiliconFlow = Boolean(process.env.SILICONFLOW_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY);
  console.log(`Server running on http://127.0.0.1:${PORT} (host ${HOST})`);
  console.log(
    `AI keys — OpenAI: ${hasOpenAI ? 'yes' : 'no'}, SiliconFlow: ${
      hasSiliconFlow ? 'yes' : 'no'
    }, Gemini (free tier): ${hasGemini ? 'yes' : 'no'}`
  );
});
