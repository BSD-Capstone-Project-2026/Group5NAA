const router = require('express').Router();
const auth   = require('./middleware');
const { Course, Assignment, Note, Grade, Resource, Flashcard, RecurringTask, TaskOccurrence } = require('./models');

// All routes require auth
router.use(auth);

/* ── GET /api/courses ── */
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch courses.' });
  }
});

/* ── POST /api/courses ── */
router.post('/', async (req, res) => {
  try {
    const { name, code, instructor, color } = req.body;
    if (!name) return res.status(400).json({ error: 'Course name is required.' });

    const course = await Course.create({
      userId: req.user._id,
      name, code, instructor, color,
    });
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create course.' });
  }
});

/* ── PUT /api/courses/:id ── */
router.put('/:id', async (req, res) => {
  try {
    const { name, code, instructor, color } = req.body;
    if (!name) return res.status(400).json({ error: 'Course name is required.' });

    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { name, code, instructor, color },
      { new: true, runValidators: true }
    );
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update course.' });
  }
});

/* ── DELETE /api/courses/:id ── */
router.delete('/:id', async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    await Flashcard.deleteMany({ courseId: req.params.id, userId: req.user._id });
    // Recurring tasks / history keep existing but are detached from the deleted course
    await RecurringTask.updateMany({ courseId: req.params.id, userId: req.user._id }, { courseId: null });
    await TaskOccurrence.updateMany({ courseId: req.params.id, userId: req.user._id }, { courseId: null });
    // Cascade: remove assignments, notes, links and grade for this course
    await Promise.all([
      Assignment.deleteMany({ courseId: req.params.id, userId: req.user._id }),
      Note.deleteMany({ courseId: req.params.id, userId: req.user._id }),
      Grade.deleteMany({ courseId: req.params.id, userId: req.user._id }),
      Resource.deleteMany({ courseId: req.params.id, userId: req.user._id }),
    ]);

    res.json({ message: 'Course and its assignments, notes, links and grade deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete course.' });
  }
});

module.exports = router;
