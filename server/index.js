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

// ── API Routes ──────────────────────────────
app.use('/api/auth',        require('./routes.auth'));
app.use('/api/courses',     require('./routes.courses'));
app.use('/api/assignments', require('./routes.assignments'));
app.use('/api/schedule',    require('./routes.schedule'));
app.use('/api/recurring',   require('./routes.recurring'));
app.use('/api/flashcards',  require('./routes.flashcards'));
app.use('/api/ai',          require('./routes.ai'));
app.use('/api/notes',       require('./routes.notes'));
app.use('/api/grades',      require('./routes.grades'));
app.use('/api/stats',       require('./routes.stats'));
app.use('/api/resources',   require('./routes.resources'));

// ── Health check ────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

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

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀  StudyFlow running at http://localhost:${PORT}`);
  });
});
