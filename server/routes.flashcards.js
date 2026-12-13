const router = require('express').Router();
const auth   = require('./middleware');
const { Flashcard, Course } = require('./models');

router.use(auth);

/* ── GET /api/flashcards?courseId= ── */
router.get('/', async (req, res) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.courseId) filter.courseId = req.query.courseId;
    res.json(await Flashcard.find(filter).sort({ createdAt: 1 }));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch flashcards.' });
  }
});

/* ── POST /api/flashcards — save one or many cards under a course ──
   body: { courseId, cards: [{ question, answer }] }                    */
router.post('/', async (req, res) => {
  try {
    const { courseId, cards } = req.body;
    if (!courseId) return res.status(400).json({ error: 'Choose a course to save the flashcards under.' });
    if (!Array.isArray(cards) || !cards.length)
      return res.status(400).json({ error: 'No flashcards to save.' });

    const course = await Course.findOne({ _id: courseId, userId: req.user._id });
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const docs = cards
      .map(c => ({ question: String(c.question || '').trim(), answer: String(c.answer || '').trim() }))
      .filter(c => c.question && c.answer)
      .slice(0, 100)
      .map(c => ({ ...c, userId: req.user._id, courseId }));
    if (!docs.length) return res.status(400).json({ error: 'Every flashcard needs a question and an answer.' });

    res.status(201).json(await Flashcard.insertMany(docs));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save flashcards.' });
  }
});

/* ── DELETE /api/flashcards/:id ── */
router.delete('/:id', async (req, res) => {
  try {
    const card = await Flashcard.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!card) return res.status(404).json({ error: 'Flashcard not found.' });
    res.json({ message: 'Flashcard deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete flashcard.' });
  }
});

module.exports = router;
