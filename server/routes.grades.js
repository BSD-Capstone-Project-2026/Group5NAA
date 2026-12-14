const router   = require('express').Router();
const mongoose = require('mongoose');
const auth     = require('./middleware');
const { Course, Grade, User } = require('./models');
const { parseGrade, regrade, summarise } = require('./gradeUtils');
const { listUniversities, getUniversity, validateCustomScale, scaleForUser } = require('./universities');

router.use(auth);

const validId = (id) => mongoose.isValidObjectId(id);

function gradeError(scale) {
  const letters = [...scale.grades].sort((a, b) => b.min - a.min).map(g => g.letter);
  return `Enter a percentage (0–100) or a letter grade for your scale (${letters.join(', ')}).`;
}

function parseCredits(value) {
  if (value === undefined || value === null || value === '') return 3;
  const c = Number(value);
  return Number.isFinite(c) && c >= 0.25 && c <= 20 ? c : null;
}

/* ── GET /api/grades/universities ── dropdown list (no grade rows) */
router.get('/universities', (req, res) => {
  res.json({ universities: listUniversities() });
});

/* ── GET /api/grades/universities/:id ── full scale for a listed university (preview) */
router.get('/universities/:id', (req, res) => {
  const u = getUniversity(req.params.id);
  if (!u) return res.status(404).json({ error: 'University not found.' });
  res.json({ scale: u });
});

/* ── PUT /api/grades/scale ── choose a university, or a custom scale.
   Body: { universityId } or { universityId: 'custom', custom: { name, grades:[{letter,min,points}] } }
   Existing grades are re-mapped onto the new scale so the GPA stays consistent. */
router.put('/scale', async (req, res) => {
  try {
    const { universityId, custom } = req.body;
    const oldScale = scaleForUser(req.user);
    let update;

    if (universityId === 'custom') {
      const result = validateCustomScale(custom);
      if (result.error) return res.status(400).json({ error: result.error });
      update = { universityId: 'custom', customScale: { name: result.scale.name, grades: result.scale.grades } };
    } else {
      if (!getUniversity(universityId)) return res.status(400).json({ error: 'Please choose a university from the list.' });
      update = { universityId, customScale: null };
    }

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
    const newScale = scaleForUser(user);

    // Re-map stored grades onto the new scale (a grade that can't be mapped is left unchanged).
    const grades = await Grade.find({ userId: req.user._id });
    for (const g of grades) {
      const next = regrade(g, oldScale, newScale);
      if (!next) continue;
      g.letter = next.letter; g.points = next.points; g.percent = next.percent;
      await g.save();
    }
    const fresh = await Grade.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.json({ user, scale: newScale, grades: fresh, summary: summarise(fresh, newScale) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update grading scale.' });
  }
});

/* ── GET /api/grades ── grades + GPA summary + the scale in effect */
router.get('/', async (req, res) => {
  try {
    const scale = scaleForUser(req.user);
    const grades = await Grade.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.json({ grades, summary: summarise(grades, scale), scale });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch grades.' });
  }
});

/* ── POST /api/grades ── one grade per course */
router.post('/', async (req, res) => {
  try {
    const { courseId, grade, credits } = req.body;
    if (!courseId || !validId(courseId)) return res.status(400).json({ error: 'A course is required.' });

    const scale = scaleForUser(req.user);
    const parsed = parseGrade(grade, scale);
    if (!parsed) return res.status(400).json({ error: gradeError(scale) });

    const cr = parseCredits(credits);
    if (cr === null) return res.status(400).json({ error: 'Credits must be a number between 0.25 and 20.' });

    const course = await Course.findOne({ _id: courseId, userId: req.user._id });
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const existing = await Grade.findOne({ userId: req.user._id, courseId });
    if (existing) return res.status(409).json({ error: 'This course already has a grade. Edit it instead.' });

    const created = await Grade.create({ userId: req.user._id, courseId, ...parsed, credits: cr });
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to save grade.' });
  }
});

/* ── PUT /api/grades/:id ── */
router.put('/:id', async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: 'Grade not found.' });
    const update = {};

    if (req.body.grade !== undefined) {
      const scale = scaleForUser(req.user);
      const parsed = parseGrade(req.body.grade, scale);
      if (!parsed) return res.status(400).json({ error: gradeError(scale) });
      Object.assign(update, parsed);
    }
    if (req.body.credits !== undefined) {
      const cr = parseCredits(req.body.credits);
      if (cr === null) return res.status(400).json({ error: 'Credits must be a number between 0.25 and 20.' });
      update.credits = cr;
    }

    const updated = await Grade.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      update,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Grade not found.' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update grade.' });
  }
});

/* ── DELETE /api/grades/:id ── */
router.delete('/:id', async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: 'Grade not found.' });
    const deleted = await Grade.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Grade not found.' });
    res.json({ message: 'Grade deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete grade.' });
  }
});

module.exports = router;
