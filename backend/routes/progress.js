// Weight progress routes scoped to the authenticated user.
const router = require('express').Router();
const auth = require('../middleware/auth');
const Progress = require('../models/Progress');

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const data = await Progress.find({ userId: req.userId }).sort({ date: 1 }).limit(30);
    res.json(data);
  } catch {
    res.status(500).json({ message: 'Unable to load progress history' });
  }
});

router.post('/', async (req, res) => {
  try {
    const body = req.body || {};
    const weight = Number(body.weight);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 1000) {
      return res.status(400).json({ message: 'Weight must be a valid positive number' });
    }
    const entry = await new Progress({
      userId: req.userId,
      weight,
      date: body.date || Date.now(),
      notes: typeof body.notes === 'string' ? body.notes.slice(0, 500) : ''
    }).save();
    res.status(201).json(entry);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid progress details' });
    }
    res.status(500).json({ message: 'Unable to save progress' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Progress.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) return res.status(404).json({ message: 'Progress entry not found' });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Unable to delete progress entry' });
  }
});

module.exports = router;
