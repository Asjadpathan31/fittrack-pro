// Authentication routes for registration, login and profile lookup.
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const requireAuth = require('../middleware/auth');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  try {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name || name.length > 80 || !emailPattern.test(email) || password.length < 8) {
      return res.status(400).json({
        message: 'Enter a name, valid email and password with at least 8 characters.'
      });
    }
    if (await User.findOne({ email })) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await new User({
      name, email, password: hashed,
      age: body.age, weight: body.weight, height: body.height, goal: body.goal
    }).save();
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({
      token,
      user: {
        id: user._id, name: user.name, email: user.email,
        weight: user.weight, height: user.height, age: user.age,
        goal: user.goal, streak: user.streak
      }
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Email already exists' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: 'Invalid registration details' });
    return res.status(500).json({ message: 'Unable to register right now' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.json({
      token,
      user: {
        id: user._id, name: user.name, email: user.email,
        weight: user.weight, height: user.height, age: user.age,
        goal: user.goal, streak: user.streak
      }
    });
  } catch {
    return res.status(500).json({ message: 'Unable to log in right now' });
  }
});

router.get('/profile', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json(user);
  } catch {
    return res.status(500).json({ message: 'Unable to load profile' });
  }
});

module.exports = router;
