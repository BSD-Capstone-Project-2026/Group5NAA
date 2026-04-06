const router        = require('express').Router();
const auth          = require('./middleware');
const { StudySession, Assignment, Course } = require('./models');

router.use(auth);

/* ── GET /api/schedule ── */
// Query params: date (YYYY-MM-DD), week (YYYY-MM-DD of week start)
router.get('/', async (req, res) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.date) {
      filter.date = req.query.date;
    } else if (req.query.week) {
      const start = req.query.week;
      const end   = new Date(start + 'T00:00:00');
      end.setDate(end.getDate() + 6);
      const endStr = end.toISOString().slice(0, 10);
      filter.date = { $gte: start, $lte: endStr };
    }
    const sessions = await StudySession.find(filter).sort({ date: 1, startTime: 1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch schedule.' });
  }
});

/* ── POST /api/schedule ── */
router.post('/', async (req, res) => {
  try {
    const { title, courseId, date, startTime, endTime, notes } = req.body;
    if (!title)     return res.status(400).json({ error: 'Title is required.' });
    if (!date)      return res.status(400).json({ error: 'Date is required.' });
    if (!startTime) return res.status(400).json({ error: 'Start time is required.' });
    if (!endTime)   return res.status(400).json({ error: 'End time is required.' });
    if (startTime >= endTime) return res.status(400).json({ error: 'End time must be after start time.' });

    const session = await StudySession.create({
      userId: req.user._id,
      title, date, startTime, endTime, notes,
      courseId: courseId || null,
    });
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create session.' });
  }
});

/* ── PUT /api/schedule/:id ── */
router.put('/:id', async (req, res) => {
  try {
    const { title, courseId, date, startTime, endTime, notes, completed } = req.body;
    const update = {};
    if (title     !== undefined) update.title     = title;
    if (courseId  !== undefined) update.courseId  = courseId || null;
    if (date      !== undefined) update.date      = date;
    if (startTime !== undefined) update.startTime = startTime;
    if (endTime   !== undefined) update.endTime   = endTime;
    if (notes     !== undefined) update.notes     = notes;
    if (completed !== undefined) update.completed = completed;

    if (update.startTime && update.endTime && update.startTime >= update.endTime)
      return res.status(400).json({ error: 'End time must be after start time.' });

    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      update,
      { new: true, runValidators: true }
    );
    if (!session) return res.status(404).json({ error: 'Session not found.' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update session.' });
  }
});

/* ── PUT /api/schedule/:id/reschedule ── */
router.put('/:id/reschedule', async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;
    if (!date)      return res.status(400).json({ error: 'New date is required.' });
    if (!startTime) return res.status(400).json({ error: 'New start time is required.' });
    if (!endTime)   return res.status(400).json({ error: 'New end time is required.' });
    if (startTime >= endTime) return res.status(400).json({ error: 'End time must be after start time.' });

    const existing = await StudySession.findOne({ _id: req.params.id, userId: req.user._id });
    if (!existing) return res.status(404).json({ error: 'Session not found.' });

    // Store original time only on first reschedule
    const originalDate      = existing.originalDate      || existing.date;
    const originalStartTime = existing.originalStartTime || existing.startTime;
    const originalEndTime   = existing.originalEndTime   || existing.endTime;

    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { date, startTime, endTime, originalDate, originalStartTime, originalEndTime },
      { new: true }
    );
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: 'Failed to reschedule session.' });
  }
});

/* ── DELETE /api/schedule/:id ── */
router.delete('/:id', async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!session) return res.status(404).json({ error: 'Session not found.' });
    res.json({ message: 'Session deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete session.' });
  }
});

/* ── GET /api/schedule/tips ── */
// Analyse study habits and return tips
router.get('/tips', async (req, res) => {
  try {
    const userId = req.user._id;

    const [sessions, assignments] = await Promise.all([
      StudySession.find({ userId }).sort({ date: -1 }).limit(100),
      Assignment.find({ userId }),
    ]);

    const tips = [];
    const now  = new Date().toISOString().slice(0, 10);

    // 1. Completion rate
    const completed = sessions.filter(s => s.completed).length;
    const total     = sessions.length;
    const rate      = total > 0 ? completed / total : null;

    if (rate !== null && rate < 0.5 && total >= 3) {
      tips.push({
        icon: '📉',
        title: 'Low session completion',
        body: `You complete about ${Math.round(rate * 100)}% of your planned sessions. Try scheduling shorter blocks (45–60 min) so they're easier to finish.`,
      });
    } else if (rate !== null && rate >= 0.8) {
      tips.push({
        icon: '🏆',
        title: 'Great completion rate!',
        body: `You're completing ${Math.round(rate * 100)}% of your sessions — keep it up! Consider adding slightly longer sessions to push your limits.`,
      });
    }

    // 2. Session length distribution
    const durations = sessions.map(s => {
      const [sh, sm] = s.startTime.split(':').map(Number);
      const [eh, em] = s.endTime.split(':').map(Number);
      return (eh * 60 + em) - (sh * 60 + sm);
    }).filter(d => d > 0);

    if (durations.length >= 3) {
      const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
      if (avg > 120) {
        tips.push({
          icon: '⏳',
          title: 'Sessions may be too long',
          body: `Your average session is ${Math.round(avg)} minutes. Research shows focus drops after 90 min — try splitting into two focused blocks with a break.`,
        });
      } else if (avg < 25) {
        tips.push({
          icon: '⚡',
          title: 'Sessions are very short',
          body: `Your average session is only ${Math.round(avg)} minutes. Aim for at least 25–30 min to enter a deep-focus state.`,
        });
      }
    }

    // 3. Day-of-week patterns
    const dayCount = Array(7).fill(0);
    sessions.forEach(s => {
      const d = new Date(s.date + 'T00:00:00').getDay();
      dayCount[d]++;
    });
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const maxDay   = dayCount.indexOf(Math.max(...dayCount));
    const minDay   = dayCount.indexOf(Math.min(...dayCount));
    if (total >= 5) {
      tips.push({
        icon: '📅',
        title: 'Your peak study day',
        body: `You study most on ${dayNames[maxDay]}s and least on ${dayNames[minDay]}s. Spreading sessions more evenly can reduce last-minute cramming.`,
      });
    }

    // 4. Overdue assignments with no sessions
    const overdue = assignments.filter(a => !a.done && a.due < now);
    if (overdue.length > 0) {
      tips.push({
        icon: '🚨',
        title: `${overdue.length} overdue assignment${overdue.length > 1 ? 's' : ''}`,
        body: `You have overdue work. Schedule a catch-up session today and set high priority in the Assignments view.`,
      });
    }

    // 5. Rescheduling patterns
    const rescheduled = sessions.filter(s => s.originalDate).length;
    if (rescheduled > 3 && total > 0 && rescheduled / total > 0.3) {
      tips.push({
        icon: '🔄',
        title: 'Frequent rescheduling',
        body: `${rescheduled} sessions were rescheduled. This might mean your initial time blocks are too ambitious — try booking sessions earlier in the day.`,
      });
    }

    // 6. No sessions this week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekStr = weekStart.toISOString().slice(0, 10);
    const thisWeek = sessions.filter(s => s.date >= weekStr);
    if (thisWeek.length === 0) {
      tips.push({
        icon: '📆',
        title: 'No sessions this week',
        body: 'You have no study sessions planned this week. Head to the Schedule view to add some!',
      });
    }

    // 7. Encouragement fallback
    if (tips.length === 0) {
      tips.push({
        icon: '🌟',
        title: 'You\'re on track!',
        body: 'Your study habits look solid. Keep scheduling regular sessions and completing your assignments on time.',
      });
    }

    res.json({ tips, stats: { total, completed, rate: rate !== null ? Math.round(rate * 100) : null } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate tips.' });
  }
});

module.exports = router;
