const express = require('express');
const { getClubs, getClubById } = require('../models/club');
const { getAllEvents } = require('../models/event');

const router = express.Router();

router.get('/clubs', async (req, res) => {
  try {
    const clubs = await getClubs();
    return res.json(clubs);
  } catch (err) {
    console.error('Fetch clubs failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/clubs/:clubId', async (req, res) => {
  try {
    const club = await getClubById(Number(req.params.clubId));
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }
    return res.json(club);
  } catch (err) {
    console.error('Fetch club failed', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/events', async (req, res) => {
  try {
    const { clubId } = req.query;
    const filter = clubId ? { clubId: Number(clubId) } : {};
    const events = await getAllEvents(filter);
    console.log(`Fetched ${events.length} events${clubId ? ` for club ${clubId}` : ''}`);
    return res.json(events);
  } catch (err) {
    console.error('Fetch events failed', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

