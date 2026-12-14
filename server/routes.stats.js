const router = require('express').Router();
const auth   = require('./middleware');
const { Assignment, StudySession, Course } = require('./models');
const { computeStats } = require('./statsUtils');

router.use(auth);

/* ── GET /api/stats?today=YYYY-MM-DD ── */
// `today` is the student's local date so "this week" and "overdue" match their clock.
router.get('/', async (req, res) => {
  try {
    const userId = req.user._id;
    const todayStr = /^\d{4}-\d{2}-\d{2}$/.test(req.query.today || '')
      ? req.query.today
      : new Date().toISOString().slice(0, 10);

    const [assignments, sessions, courses] = await Promise.all([
      Assignment.find({ userId }).lean(),
      StudySession.find({ userId }).lean(),
      Course.find({ userId }).lean(),
    ]);

    res.json(computeStats({ assignments, sessions, courses, todayStr }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load statistics.' });
  }
});

module.exports = router;
