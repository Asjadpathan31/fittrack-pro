// Workout routes. All reads and writes are scoped to the authenticated user.
const router = require('express').Router();
const auth = require('../middleware/auth');
const Workout = require('../models/Workout');
const User = require('../models/User');

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const workouts = await Workout.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(workouts);
  } catch {
    res.status(500).json({ message: 'Unable to load workouts' });
  }
});

router.post('/', async (req, res) => {
  try {
    const body = req.body || {};
    if (typeof body.title !== 'string' || !body.title.trim()) {
      return res.status(400).json({ message: 'Workout title is required' });
    }
    const exercises = Array.isArray(body.exercises) ? body.exercises.map((exercise) => ({
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      weight: exercise.weight,
      duration: exercise.duration
    })) : [];
    const workout = await new Workout({
      userId: req.userId,
      title: body.title.trim(),
      category: body.category,
      exercises,
      duration: body.duration,
      calories: body.calories,
      notes: typeof body.notes === 'string' ? body.notes : ''
    }).save();

    const user = await User.findById(req.userId);
    if (user) {
      const today = new Date().toDateString();
      const lastDate = user.lastWorkoutDate ? new Date(user.lastWorkoutDate).toDateString() : null;
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (lastDate !== today) {
        user.streak = lastDate === yesterday ? user.streak + 1 : 1;
        user.lastWorkoutDate = new Date();
        await user.save();
      }
    }
    res.status(201).json({ workout, streak: user?.streak || 0 });
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ message: 'Invalid workout details' });
    res.status(500).json({ message: 'Unable to save workout' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const body = req.body || {};
    const updates = {};
    for (const field of ['title', 'category', 'exercises', 'duration', 'calories', 'notes']) {
      if (Object.prototype.hasOwnProperty.call(body, field)) updates[field] = body[field];
    }
    if (!Object.keys(updates).length) {
      return res.status(400).json({ message: 'No editable workout fields supplied' });
    }
    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!workout) return res.status(404).json({ message: 'Workout not found' });
    res.json(workout);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid workout details' });
    }
    res.status(500).json({ message: 'Unable to update workout' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!workout) return res.status(404).json({ message: 'Workout not found' });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Unable to delete workout' });
  }
});

module.exports = router;
