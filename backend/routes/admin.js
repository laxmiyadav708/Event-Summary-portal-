const express = require('express');
const { body, validationResult } = require('express-validator');
const { STATIC_CLUBS } = require('../database');
const { signAdminToken, authMiddleware, requireRole } = require('../middleware/auth');
const { getClubByAdminId, getClubById, updateClub, incrementEventCounter, incrementMembers } = require('../models/club');
const { getEventsByClub, createEvent, deleteEvent } = require('../models/event');
const { getRequestsByClub, getRequestById, updateRequestStatus } = require('../models/request');
const { getUserById, updateUserCollections } = require('../models/user');
const upload = require('../middleware/multer');

const router = express.Router();

const loginValidations = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required')
];

function validationFailed(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({ errors: errors.array() });
    return true;
  }
  return false;
}

function ensureClubAccess(req, res, next) {
  const clubId = Number(req.params.clubId);
  if (req.user.role !== 'admin' || req.user.clubId !== clubId) {
    return res.status(403).json({ message: 'Not authorized for this club' });
  }
  return next();
}

router.post('/login', loginValidations, async (req, res) => {
  if (validationFailed(req, res)) {
    return;
  }

  try {
    const { email, password } = req.body;
    const staticClub = STATIC_CLUBS.find((club) => club.email.toLowerCase() === email.toLowerCase());
    if (!staticClub || staticClub.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const club = await getClubByAdminId(staticClub.adminId);
    if (!club) {
      return res.status(500).json({ message: 'Static club missing from database' });
    }

    const token = signAdminToken(club);
    // eslint-disable-next-line no-unused-vars
    const { password: hashedPassword, ...safeClub } = club;
    return res.json({ token, user: { ...safeClub, role: 'admin' } });
  } catch (err) {
    console.error('Admin login failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:clubId', authMiddleware, requireRole('admin'), ensureClubAccess, async (req, res) => {
  try {
    const club = await getClubById(Number(req.params.clubId));
    return res.json(club);
  } catch (err) {
    console.error('Fetch club failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:clubId', authMiddleware, requireRole('admin'), ensureClubAccess, async (req, res) => {
  try {
    const clubId = Number(req.params.clubId);
    const membersValue = req.body.members;
    const updates = {
      name: req.body.name,
      description: req.body.description,
      members: membersValue !== undefined && membersValue !== null ? Number(membersValue) : undefined,
      image: req.body.image,
      activities: Array.isArray(req.body.activities)
        ? req.body.activities
        : typeof req.body.activities === 'string'
          ? req.body.activities.split(',').map((item) => item.trim()).filter(Boolean)
          : undefined
    };
    const updated = await updateClub(clubId, updates);
    return res.json(updated);
  } catch (err) {
    console.error('Update club failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post(
  '/:clubId/events',
  authMiddleware,
  requireRole('admin'),
  ensureClubAccess,
  upload.single('image'),
  async (req, res) => {
    try {
      const clubId = Number(req.params.clubId);
      const body = req.body;
      if (!body.title) {
        return res.status(400).json({ message: 'Event title is required' });
      }

      const event = await createEvent({
        clubId,
        title: body.title,
        date: body.date,
        description: body.description,
        imagePath: req.file ? `/uploads/events/${req.file.filename}` : null
      });

      await incrementEventCounter(clubId, 1);
      return res.status(201).json(event);
    } catch (err) {
      console.error('Create event failed', err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

router.get('/:clubId/events', authMiddleware, requireRole('admin'), ensureClubAccess, async (req, res) => {
  try {
    const events = await getEventsByClub(Number(req.params.clubId));
    return res.json(events);
  } catch (err) {
    console.error('Fetch club events failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:clubId/events/:eventId', authMiddleware, requireRole('admin'), ensureClubAccess, async (req, res) => {
  try {
    const clubId = Number(req.params.clubId);
    const eventId = Number(req.params.eventId);
    
    console.log(`Attempting to delete event ${eventId} from club ${clubId}`);
    
    const event = await deleteEvent(eventId);
    if (!event) {
      console.log(`Event ${eventId} not found`);
      return res.status(404).json({ message: 'Event not found' });
    }
    
    if (event.clubId !== clubId) {
      console.log(`Event ${eventId} does not belong to club ${clubId}`);
      return res.status(403).json({ message: 'Event does not belong to this club' });
    }
    
    await incrementEventCounter(clubId, -1);
    
    // Delete the image file if it exists
    if (event.rawImagePath && event.rawImagePath.startsWith('/uploads/events/')) {
      const fs = require('fs');
      const path = require('path');
      const imagePath = path.join(__dirname, '..', event.rawImagePath);
      if (fs.existsSync(imagePath)) {
        try {
          fs.unlinkSync(imagePath);
          console.log(`Deleted image file: ${imagePath}`);
        } catch (err) {
          console.error('Failed to delete image file', err);
        }
      }
    }
    
    console.log(`Successfully deleted event ${eventId}`);
    return res.json({ message: 'Event deleted successfully', event });
  } catch (err) {
    console.error('Delete event failed', err);
    console.error('Error stack:', err.stack);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/:clubId/requests', authMiddleware, requireRole('admin'), ensureClubAccess, async (req, res) => {
  try {
    const requests = await getRequestsByClub(Number(req.params.clubId));
    return res.json(requests);
  } catch (err) {
    console.error('Fetch requests failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

async function updateRequestAndUser(requestId, status, clubId) {
  const request = await getRequestById(requestId);
  if (!request || request.clubId !== clubId) {
    return { error: 'Request not found for this club' };
  }

  const updatedRequest = await updateRequestStatus(requestId, status);
  const user = await getUserById(request.userId);
  if (user) {
    const filtered = (user.appliedClubs || []).filter((id) => id !== clubId);
    await updateUserCollections(user.id, { appliedClubs: filtered });
  }

  if (status === 'approved') {
    await incrementMembers(clubId, 1);
  }
  return { updatedRequest };
}

router.put('/:clubId/requests/:requestId/approve', authMiddleware, requireRole('admin'), ensureClubAccess, async (req, res) => {
  try {
    const clubId = Number(req.params.clubId);
    const requestId = Number(req.params.requestId);

    const result = await updateRequestAndUser(requestId, 'approved', clubId);
    if (result.error) {
      return res.status(404).json({ message: result.error });
    }

    return res.json({ message: 'Request approved', request: result.updatedRequest });
  } catch (err) {
    console.error('Approve request failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:clubId/requests/:requestId/reject', authMiddleware, requireRole('admin'), ensureClubAccess, async (req, res) => {
  try {
    const clubId = Number(req.params.clubId);
    const requestId = Number(req.params.requestId);

    const result = await updateRequestAndUser(requestId, 'rejected', clubId);
    if (result.error) {
      return res.status(404).json({ message: result.error });
    }

    return res.json({ message: 'Request rejected', request: result.updatedRequest });
  } catch (err) {
    console.error('Reject request failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

