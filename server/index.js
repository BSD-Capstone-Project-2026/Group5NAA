require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const connectDB = require('./db');

const app = express();

// ── Middleware ──────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static frontend ─────────────────────────
app.use(express.static(path.join(__dirname, '../public')));

// ── Health check ────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// ── Connect to MongoDB before any API route (works locally and on serverless hosts like Vercel) ──
app.use('/api', async (req, res, next) => {
  try { await connectDB(); next(); }
  catch (err) { res.status(500).json({ error: 'Database connection failed. Check MONGO_URI and Atlas network access.' }); }
});

// ── API Routes ──────────────────────────────
app.use('/api/auth',        require('./routes.auth'));
app.use('/api/courses',     require('./routes.courses'));
app.use('/api/assignments', require('./routes.assignments'));
app.use('/api/schedule',    require('./routes.schedule'));
app.use('/api/recurring',   require('./routes.recurring'));
app.use('/api/flashcards',  require('./routes.flashcards'));
app.use('/api/ai',          require('./routes.ai'));

// ── Catch-all: serve frontend ────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ── 404 / Error handlers ────────────────────
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.' });
});

// ── Start ───────────────────────────────────
const PORT = process.env.PORT || 3000;

// Only start a listener when run directly (npm start / npm run dev).
// On Vercel the app is imported by api/index.js and handled as a serverless function.
if (require.main === module) {
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`🚀  StudyFlow running at http://localhost:${PORT}`)))
    .catch(() => process.exit(1));
}

module.exports = app;
