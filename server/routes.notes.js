const router   = require('express').Router();
const mongoose = require('mongoose');
const auth     = require('./middleware');
const { Course, Note } = require('./models');

router.use(auth);

const validId = (id) => mongoose.isValidObjectId(id);

/* ── GET /api/notes?courseId= ── */
router.get('/', async (req, res) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.courseId) {
      if (!validId(req.query.courseId)) return res.status(400).json({ error: 'Invalid course.' });
      filter.courseId = req.query.courseId;
    }
    const notes = await Note.find(filter).sort({ updatedAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notes.' });
  }
});

/* ── POST /api/notes ── */
router.post('/', async (req, res) => {
  try {
    const { courseId, title, content } = req.body;
    if (!courseId || !validId(courseId)) return res.status(400).json({ error: 'A course is required.' });
    if (!content || !String(content).trim()) return res.status(400).json({ error: 'Note content is required.' });

    // The course must belong to this student
    const course = await Course.findOne({ _id: courseId, userId: req.user._id });
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const note = await Note.create({
      userId: req.user._id,
      courseId,
      title: title || '',
      content,
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create note.' });
  }
});

/* ── PUT /api/notes/:id ── */
router.put('/:id', async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: 'Note not found.' });
    const { title, content } = req.body;

    const update = {};
    if (title !== undefined) update.title = title;
    if (content !== undefined) {
      if (!String(content).trim()) return res.status(400).json({ error: 'Note content is required.' });
      update.content = content;
    }

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      update,
      { new: true, runValidators: true }
    );
    if (!note) return res.status(404).json({ error: 'Note not found.' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update note.' });
  }
});

/* ── DELETE /api/notes/:id ── */
router.delete('/:id', async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: 'Note not found.' });
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!note) return res.status(404).json({ error: 'Note not found.' });
    res.json({ message: 'Note deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete note.' });
  }
});

module.exports = router;
