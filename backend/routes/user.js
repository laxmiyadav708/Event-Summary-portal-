const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { authMiddleware, requireRole, signUserToken } = require('../middleware/auth');
const {
  createUser,
  getUserByEmail,
  getUserById,
  updateUser,
  updateUserCollections
} = require('../models/user');
const { getEventById, saveRegisteredUsers, setLikes } = require('../models/event');
const { getClubById } = require('../models/club');
const { createRequest, findPendingRequest, getRequestsByUser } = require('../models/request');

const router = express.Router();

const registerValidations = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be 6+ chars'),
  body('rollNumber').optional().trim()
];

const loginValidations = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required')
];

function hasValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({ errors: errors.array() });
    return true;
  }
  return false;
}

function sanitizeUser(user) {
  if (!user) return null;
  // eslint-disable-next-line no-unused-vars
  const { password, ...safe } = user;
  return { ...safe, role: 'student' };
}

router.post('/register', registerValidations, async (req, res) => {
  if (hasValidationErrors(req, res)) {
    return;
  }

  try {
    const { name, email, password, rollNumber } = req.body;
    const existing = await getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await createUser({ name, email: email.toLowerCase(), password: hashedPassword, rollNumber });
    const token = signUserToken(newUser);
    return res.status(201).json({ token, user: sanitizeUser(newUser) });
  } catch (err) {
    console.error('User registration failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', loginValidations, async (req, res) => {
  if (hasValidationErrors(req, res)) {
    return;
  }

  try {
    const { email, password } = req.body;
    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signUserToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('User login failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:userId', authMiddleware, requireRole('student'), async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (req.user.id !== userId) {
      return res.status(403).json({ message: 'Cannot view other profiles' });
    }
    const user = await getUserById(userId);
    return res.json(sanitizeUser(user));
  } catch (err) {
    console.error('Fetch profile failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:userId', authMiddleware, requireRole('student'), async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (req.user.id !== userId) {
      return res.status(403).json({ message: 'Cannot edit other profiles' });
    }

    const updated = await updateUser(userId, {
      name: req.body.name,
      rollNumber: req.body.rollNumber
    });
    return res.json(sanitizeUser(updated));
  } catch (err) {
    console.error('Update profile failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/events/:eventId/like', authMiddleware, requireRole('student'), async (req, res) => {
  try {
    const eventId = Number(req.params.eventId);
    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const event = await getEventById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const likedEvents = new Set(user.likedEvents || []);
    let likes = event.likes || 0;
    let action = 'liked';

    if (likedEvents.has(eventId)) {
      likedEvents.delete(eventId);
      likes = Math.max(likes - 1, 0);
      action = 'unliked';
    } else {
      likedEvents.add(eventId);
      likes += 1;
    }

    const updatedUser = await updateUserCollections(user.id, { likedEvents: Array.from(likedEvents) });
    const updatedEvent = await setLikes(eventId, likes);

    return res.json({
      message: `Event ${action}`,
      likes: updatedEvent.likes,
      liked: action === 'liked',
      user: sanitizeUser(updatedUser)
    });
  } catch (err) {
    console.error('Toggle like failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/events/:eventId/register', authMiddleware, requireRole('student'), async (req, res) => {
  try {
    const eventId = Number(req.params.eventId);
    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.registeredEvents.includes(eventId)) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    const event = await getEventById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const updatedRegistrations = [...event.registeredUsers];
    updatedRegistrations.push({
      userId: user.id,
      name: user.name,
      email: user.email,
      rollNumber: user.rollNumber
    });

    const updatedEvent = await saveRegisteredUsers(eventId, updatedRegistrations);
    const updatedUser = await updateUserCollections(user.id, {
      registeredEvents: [...user.registeredEvents, eventId]
    });

    return res.json({
      message: 'Registered successfully',
      event: updatedEvent,
      user: sanitizeUser(updatedUser)
    });
  } catch (err) {
    console.error('Event registration failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/clubs/:clubId/apply', authMiddleware, requireRole('student'), async (req, res) => {
  try {
    const clubId = Number(req.params.clubId);
    const club = await getClubById(clubId);
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }

    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.appliedClubs.includes(clubId)) {
      return res.status(400).json({ message: 'Already applied to this club' });
    }

    const pending = await findPendingRequest(clubId, user.id);
    if (pending) {
      return res.status(409).json({ message: 'Request already pending' });
    }

    const request = await createRequest({
      clubId,
      userId: user.id,
      name: user.name,
      email: user.email,
      rollNumber: user.rollNumber
    });

    const updatedUser = await updateUserCollections(user.id, {
      appliedClubs: [...user.appliedClubs, clubId]
    });

    return res.status(201).json({
      message: 'Request submitted',
      request,
      user: sanitizeUser(updatedUser)
    });
  } catch (err) {
    console.error('Club application failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:userId/requests', authMiddleware, requireRole('student'), async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (req.user.id !== userId) {
      return res.status(403).json({ message: 'Cannot view other users requests' });
    }
    const requests = await getRequestsByUser(userId);
    return res.json(requests);
  } catch (err) {
    console.error('Fetch user requests failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

