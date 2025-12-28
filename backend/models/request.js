const { runAsync, getAsync, allAsync } = require('../database');

async function createRequest({ clubId, userId, name, email, rollNumber }) {
  const result = await runAsync(
    `INSERT INTO ClubRequests (clubId, userId, name, email, rollNumber, status)
     VALUES (?, ?, ?, ?, ?, 'pending')`,
    [clubId, userId, name, email, rollNumber]
  );
  return getRequestById(result.lastID);
}

async function getRequestById(id) {
  const row = await getAsync(
    `SELECT id, clubId, userId, name, email, rollNumber, status, createdAt
     FROM ClubRequests
     WHERE id = ?`,
    [id]
  );
  return row;
}

async function getRequestsByClub(clubId) {
  const rows = await allAsync(
    `SELECT id, clubId, userId, name, email, rollNumber, status, createdAt
     FROM ClubRequests
     WHERE clubId = ? AND status = 'pending'
     ORDER BY createdAt DESC`,
    [clubId]
  );
  return rows;
}

async function updateRequestStatus(id, status) {
  await runAsync(`UPDATE ClubRequests SET status = ? WHERE id = ?`, [status, id]);
  return getRequestById(id);
}

async function deleteRequest(id) {
  await runAsync(`DELETE FROM ClubRequests WHERE id = ?`, [id]);
}

async function findPendingRequest(clubId, userId) {
  return getAsync(
    `SELECT id, status FROM ClubRequests WHERE clubId = ? AND userId = ? AND status = 'pending' LIMIT 1`,
    [clubId, userId]
  );
}

async function getRequestsByUser(userId) {
  const rows = await allAsync(
    `SELECT cr.id, cr.clubId, cr.userId, cr.name, cr.email, cr.rollNumber, cr.status, cr.createdAt,
            c.name AS clubName
     FROM ClubRequests cr
     JOIN Clubs c ON c.id = cr.clubId
     WHERE cr.userId = ?
     ORDER BY cr.createdAt DESC`,
    [userId]
  );
  return rows;
}

module.exports = {
  createRequest,
  getRequestById,
  getRequestsByClub,
  updateRequestStatus,
  deleteRequest,
  findPendingRequest,
  getRequestsByUser
};

