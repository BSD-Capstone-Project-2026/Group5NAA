const router = require('express').Router();
const auth   = require('./middleware');
const { AIError, hasKey, generateFlashcards, breakDownAssignment } = require('./ai');
const { isValidDate, todayStr } = require('./recurrence');

router.use(auth);

const MAX_NOTES = 20000;
const MAX_INSTRUCTIONS = 10000;

router.get('/status', (req, res) => res.json({ aiEnabled: hasKey() }));

/* ── POST /api/ai/flashcards — generate (not saved yet) ── body: { notes, count? } */
router.post('/flashcards', async (req, res) => {
  const notes = String(req.body.notes || '').trim();
  if (!notes) return res.status(400).json({ error: 'Please enter some course notes first.' });
  if (notes.length < 20) return res.status(400).json({ error: 'Your notes are too short to make flashcards from. Add a bit more detail.' });
  if (notes.length > MAX_NOTES) return res.status(400).json({ error: `Notes are too long (max ${MAX_NOTES} characters).` });
  const count = Math.min(Math.max(parseInt(req.body.count, 10) || 8, 1), 20);

  try {
    res.json(await generateFlashcards(notes, count));
  } catch (err) {
    if (err instanceof AIError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Failed to generate flashcards.' });
  }
});

/* ── POST /api/ai/breakdown — body: { instructions, dueDate? } ── */
router.post('/breakdown', async (req, res) => {
  const instructions = String(req.body.instructions || '').trim();
  if (!instructions) return res.status(400).json({ error: 'Please enter the assignment instructions first.' });
  if (instructions.length < 15) return res.status(400).json({ error: 'The instructions are too short. Add more detail about the assignment.' });
  if (instructions.length > MAX_INSTRUCTIONS) return res.status(400).json({ error: `Instructions are too long (max ${MAX_INSTRUCTIONS} characters).` });

  const today = todayStr();
  let dueDate = req.body.dueDate || null;
  if (dueDate) {
    if (!isValidDate(dueDate)) return res.status(400).json({ error: 'The final due date is invalid.' });
    if (dueDate < today) return res.status(400).json({ error: 'The final due date is in the past.' });
  }

  try {
    res.json(await breakDownAssignment(instructions, dueDate, today));
  } catch (err) {
    if (err instanceof AIError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Failed to break down the assignment.' });
  }
});

module.exports = router;
