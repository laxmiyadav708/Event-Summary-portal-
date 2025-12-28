const { runAsync, getAsync, allAsync } = require('../database');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000';

function formatImagePath(imagePath) {
  if (!imagePath) return null;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  if (imagePath.startsWith('/')) {
    return `${API_BASE_URL}${imagePath}`;
  }
  return `${API_BASE_URL}/uploads/events/${imagePath}`;
}

function deserializeEvent(row) {
  if (!row) return null;
  return {
    ...row,
    registeredUsers: row.registeredUsers ? JSON.parse(row.registeredUsers) : [],
    imagePath: formatImagePath(row.imagePath)
  };
}

async function getEventById(id) {
  const row = await getAsync(
    `SELECT id, clubId, title, date, description, imagePath, likes, registered, registeredUsers
     FROM Events
     WHERE id = ?`,
    [id]
  );
  return deserializeEvent(row);
}

async function getEventsByClub(clubId) {
  const rows = await allAsync(
    `SELECT id, clubId, title, date, description, imagePath, likes, registered, registeredUsers
     FROM Events
     WHERE clubId = ?
     ORDER BY date DESC`,
    [clubId]
  );
  return rows.map(deserializeEvent);
}

async function getAllEvents(filter = {}) {
  let sql = `
    SELECT e.id, e.clubId, e.title, e.date, e.description, e.imagePath, e.likes, e.registered, e.registeredUsers,
           c.name AS clubName, c.image AS clubImage
    FROM Events e
    JOIN Clubs c ON c.id = e.clubId
  `;
  const params = [];

  if (filter.clubId) {
    sql += ' WHERE e.clubId = ?';
    params.push(filter.clubId);
  }

  sql += ' ORDER BY e.date DESC';
  const rows = await allAsync(sql, params);
  return rows.map((row) => ({
    ...deserializeEvent(row),
    clubName: row.clubName,
    clubImage: row.clubImage
  }));
}

async function createEvent(payload) {
  const { clubId, title, date, description, imagePath } = payload;
  const result = await runAsync(
    `INSERT INTO Events (clubId, title, date, description, imagePath, likes, registered, registeredUsers)
     VALUES (?, ?, ?, ?, ?, 0, 0, '[]')`,
    [clubId, title, date, description, imagePath]
  );
  return getEventById(result.lastID);
}

async function saveRegisteredUsers(eventId, registeredUsers) {
  await runAsync(
    `UPDATE Events SET registered = ?, registeredUsers = ? WHERE id = ?`,
    [registeredUsers.length, JSON.stringify(registeredUsers), eventId]
  );
  return getEventById(eventId);
}

async function setLikes(eventId, likes) {
  await runAsync(`UPDATE Events SET likes = ? WHERE id = ?`, [likes, eventId]);
  return getEventById(eventId);
}

async function deleteEvent(eventId) {
  // Get event with raw imagePath from database before deletion
  const rawRow = await getAsync(
    `SELECT id, clubId, title, date, description, imagePath, likes, registered, registeredUsers
     FROM Events WHERE id = ?`,
    [eventId]
  );
  if (!rawRow) {
    return null;
  }
  
  const event = deserializeEvent(rawRow);
  const rawImagePath = rawRow.imagePath;
  
  await runAsync(`DELETE FROM Events WHERE id = ?`, [eventId]);
  return { ...event, rawImagePath };
}

module.exports = {
  getEventById,
  getEventsByClub,
  getAllEvents,
  createEvent,
  saveRegisteredUsers,
  setLikes,
  deleteEvent
};

