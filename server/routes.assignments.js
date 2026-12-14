const router = require('express').Router();
const auth   = require('./middleware');
const { Assignment } = require('./models');

router.use(auth);

/* ── GET /api/assignments ── */
// Query params: courseId, status (pending|done)
router.get('/', async (req, res) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.courseId) filter.courseId = req.query.courseId;
    if (req.query.status === 'pending') filter.done = false;
    if (req.query.status === 'done')    filter.done = true;

    const assignments = await Assignment.find(filter).sort({ due: 1, createdAt: 1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch assignments.' });
  }
});

/* ── POST /api/assignments ── */
router.post('/', async (req, res) => {
  try {
    const { title, courseId, due, priority, notes, type } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required.' });
    if (!due)   return res.status(400).json({ error: 'Due date is required.' });

    const assignment = await Assignment.create({
      userId: req.user._id,
      title, due, priority, notes, type,
      courseId: courseId || null,
    });
    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create assignment.' });
  }
});

/* ── POST /api/assignments/bulk ── (used by AI task breakdown)
   body: { courseId, tasks: [{ title, description, due, priority? }] }  */
router.post('/bulk', async (req, res) => {
  try {
    const { courseId, tasks } = req.body;
    if (!Array.isArray(tasks) || !tasks.length)
      return res.status(400).json({ error: 'No tasks to save.' });

    const docs = [];
    for (const t of tasks.slice(0, 50)) {
      const title = String(t.title || '').trim();
      const due   = String(t.due || '');
      if (!title) return res.status(400).json({ error: 'Every task needs a title.' });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) return res.status(400).json({ error: `"${title}" needs a valid due date.` });
      docs.push({
        userId: req.user._id, courseId: courseId || null, title, due,
        notes: String(t.description || t.notes || '').trim(),
        priority: ['low','medium','high'].includes(t.priority) ? t.priority : 'medium',
      });
    }
    res.status(201).json(await Assignment.insertMany(docs));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save tasks.' });
  }
});

/* ── PUT /api/assignments/:id ── */
router.put('/:id', async (req, res) => {
  try {
    const { title, courseId, due, priority, notes, done, type } = req.body;
    if (title !== undefined && !title)
      return res.status(400).json({ error: 'Title cannot be empty.' });

    const update = {};
    if (title    !== undefined) update.title    = title;
    if (courseId !== undefined) update.courseId = courseId || null;
    if (due      !== undefined) update.due      = due;
    if (priority !== undefined) update.priority = priority;
    if (notes    !== undefined) update.notes    = notes;
    if (done     !== undefined) update.done     = done;
    if (type     !== undefined) update.type     = type;

    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      update,
      { new: true, runValidators: true }
    );
    if (!assignment) return res.status(404).json({ error: 'Assignment not found.' });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update assignment.' });
  }
});

/* ── DELETE /api/assignments/:id ── */
router.delete('/:id', async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!assignment) return res.status(404).json({ error: 'Assignment not found.' });
    res.json({ message: 'Assignment deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete assignment.' });
  }
});

module.exports = router;
