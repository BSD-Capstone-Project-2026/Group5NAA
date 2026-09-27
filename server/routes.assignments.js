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
