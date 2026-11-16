const router   = require('express').Router();
const mongoose = require('mongoose');
const auth     = require('./middleware');
const { Course, Resource } = require('./models');
const { normaliseUrl, fetchMeta } = require('./linkMeta');

router.use(auth);
const validId = (id) => mongoose.isValidObjectId(id);

/* ── GET /api/resources[?courseId=] ── */
router.get('/', async (req, res) => {
  try {
    const q = { userId: req.user._id };
    if (req.query.courseId) {
      if (!validId(req.query.courseId)) return res.status(400).json({ error: 'Invalid course.' });
      q.courseId = req.query.courseId;
    }
    res.json(await Resource.find(q).sort({ createdAt: 1 }));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch links.' });
  }
});

/* ── POST /api/resources ── { courseId, url } */
router.post('/', async (req, res) => {
  try {
    const { courseId, url } = req.body;
    if (!courseId || !validId(courseId)) return res.status(400).json({ error: 'A course is required.' });

    const parsed = normaliseUrl(url);
    if (parsed.error) return res.status(400).json({ error: parsed.error });

    const course = await Course.findOne({ _id: courseId, userId: req.user._id });
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    if (await Resource.findOne({ userId: req.user._id, courseId, url: parsed.url }))
      return res.status(409).json({ error: 'That link is already saved for this course.' });

    const meta = await fetchMeta(parsed.url);
    const created = await Resource.create({
      userId: req.user._id, courseId, url: parsed.url, title: meta.title, favicon: meta.favicon,
    });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save link.' });
  }
});

/* ── DELETE /api/resources/:id ── */
router.delete('/:id', async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: 'Link not found.' });
    const del = await Resource.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!del) return res.status(404).json({ error: 'Link not found.' });
    res.json({ message: 'Link deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete link.' });
  }
});

module.exports = router;
