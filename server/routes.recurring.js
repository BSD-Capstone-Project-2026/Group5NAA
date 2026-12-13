const router = require('express').Router();
const auth   = require('./middleware');
const { RecurringTask, TaskOccurrence } = require('./models');
const { addDays, diffDays, todayStr, datesInRange, normalizeRule } = require('./recurrence');

router.use(auth);

// How far ahead upcoming tasks are auto-generated
const HORIZON_DAYS = 14;

/** Create any missing occurrences for [today, today+HORIZON] (idempotent). */
async function generateUpcoming(userId, onlyRule = null, rangeFrom = null, rangeTo = null) {
  const today = todayStr();
  // Never generate in the past (that would create phantom "overdue" tasks)
  const from = rangeFrom && rangeFrom > today ? rangeFrom : today;
  const to   = rangeTo || addDays(today, HORIZON_DAYS);
  if (from > to) return;
  const rules = onlyRule ? [onlyRule] : await RecurringTask.find({ userId });

  for (const rule of rules) {
    const dates = datesInRange(rule, from, to);
    if (!dates.length) continue;
    const ops = dates.map(date => ({
      updateOne: {
        filter: { recurringId: rule._id, date },
        update: { $setOnInsert: {
          userId, courseId: rule.courseId,
          title: rule.title, type: rule.type || 'study', notes: rule.notes, completed: false,
        } },
        upsert: true,
      },
    }));
    await TaskOccurrence.bulkWrite(ops, { ordered: false });
  }
}

/* ── GET /api/recurring  — list rules (also tops up upcoming occurrences) ── */
router.get('/', async (req, res) => {
  try {
    await generateUpcoming(req.user._id);
    const rules = await RecurringTask.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.json(rules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch recurring tasks.' });
  }
});

/* ── GET /api/recurring/occurrences?status=upcoming|completed ── */
router.get('/occurrences', async (req, res) => {
  try {
    const filter = { userId: req.user._id };
    const today = todayStr();
    let sort = { date: 1 };
    if (req.query.type && ['study', 'assignment', 'exam'].includes(req.query.type)) filter.type = req.query.type;

    // Date-range mode (used by the Schedule page): every occurrence, done or not, in [from, to]
    const { from, to } = req.query;
    if (from || to) {
      const D = /^\d{4}-\d{2}-\d{2}$/;
      if (!D.test(from || '') || !D.test(to || '') || to < from)
        return res.status(400).json({ error: 'A valid from/to date range is required.' });
      if (diffDays(from, to) > 62) return res.status(400).json({ error: 'Date range too large (max 62 days).' });
      await generateUpcoming(req.user._id, null, from, to);
      filter.date = { $gte: from, $lte: to };
      return res.json(await TaskOccurrence.find(filter).sort({ date: 1, createdAt: 1 }).limit(500));
    }

    if (req.query.status === 'completed') {
      filter.completed = true;
      sort = { completedAt: -1 };
    } else {
      filter.completed = false;
      filter.date = { $lte: addDays(today, HORIZON_DAYS) };   // overdue + next 14 days
    }
    const items = await TaskOccurrence.find(filter).sort(sort).limit(500);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tasks.' });
  }
});

/* ── PUT /api/recurring/occurrences/:id — mark complete / incomplete ── */
router.put('/occurrences/:id', async (req, res) => {
  try {
    const completed = !!req.body.completed;
    const occ = await TaskOccurrence.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { completed, completedAt: completed ? new Date() : null },
      { new: true }
    );
    if (!occ) return res.status(404).json({ error: 'Task not found.' });
    res.json(occ);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task.' });
  }
});

/* ── POST /api/recurring ── */
router.post('/', async (req, res) => {
  try {
    const { error, value } = normalizeRule(req.body);
    if (error) return res.status(400).json({ error });
    const rule = await RecurringTask.create({ ...value, userId: req.user._id });
    await generateUpcoming(req.user._id, rule);
    res.status(201).json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create recurring task.' });
  }
});

/* ── PUT /api/recurring/:id — edit; pending future occurrences are regenerated ── */
router.put('/:id', async (req, res) => {
  try {
    const { error, value } = normalizeRule(req.body);
    if (error) return res.status(400).json({ error });
    const rule = await RecurringTask.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id }, value, { new: true, runValidators: true }
    );
    if (!rule) return res.status(404).json({ error: 'Recurring task not found.' });

    // Drop pending occurrences from today on, then regenerate from the new rule.
    // Completed ones and past pending ones are kept untouched.
    await TaskOccurrence.deleteMany({
      recurringId: rule._id, userId: req.user._id, completed: false, date: { $gte: todayStr() },
    });
    await TaskOccurrence.updateMany(
      { recurringId: rule._id, userId: req.user._id, completed: false, date: { $lt: todayStr() } },
      { type: rule.type }
    );
    await generateUpcoming(req.user._id, rule);
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update recurring task.' });
  }
});

/* ── DELETE /api/recurring/:id — removes the rule + pending tasks, keeps completed history ── */
router.delete('/:id', async (req, res) => {
  try {
    const rule = await RecurringTask.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!rule) return res.status(404).json({ error: 'Recurring task not found.' });
    await TaskOccurrence.deleteMany({ recurringId: rule._id, userId: req.user._id, completed: false });
    await TaskOccurrence.updateMany({ recurringId: rule._id, userId: req.user._id }, { recurringId: null });
    res.json({ message: 'Recurring task deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete recurring task.' });
  }
});

module.exports = router;
