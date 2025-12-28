const { runAsync, getAsync, allAsync } = require('../database');

function deserializeClub(row) {
  if (!row) return null;
  return {
    ...row,
    activities: row.activities ? JSON.parse(row.activities) : []
  };
}

async function getClubs() {
  const rows = await allAsync(
    `SELECT id, name, adminId, email, description, members, image, activities, eventsCount FROM Clubs ORDER BY name ASC`
  );
  return rows.map(deserializeClub);
}

async function getClubById(id) {
  const row = await getAsync(
    `SELECT id, name, adminId, email, description, members, image, activities, eventsCount FROM Clubs WHERE id = ?`,
    [id]
  );
  return deserializeClub(row);
}

async function getClubByAdminId(adminId) {
  const row = await getAsync(
    `SELECT id, name, adminId, email, description, members, image, activities, eventsCount, password FROM Clubs WHERE adminId = ?`,
    [adminId]
  );
  return row ? { ...deserializeClub(row), password: row.password } : null;
}

async function getClubByEmail(email) {
  const row = await getAsync(
    `SELECT id, name, adminId, email, description, members, image, activities, eventsCount, password FROM Clubs WHERE lower(email) = lower(?)`,
    [email]
  );
  return row ? { ...deserializeClub(row), password: row.password } : null;
}

async function updateClub(clubId, updates = {}) {
  const allowedFields = ['description', 'members', 'image', 'activities', 'name'];
  const setFragments = [];
  const values = [];

  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) {
      if (field === 'activities') {
        setFragments.push(`${field} = ?`);
        values.push(JSON.stringify(updates[field]));
      } else {
        setFragments.push(`${field} = ?`);
        values.push(updates[field]);
      }
    }
  });

  if (!setFragments.length) {
    return getClubById(clubId);
  }

  values.push(clubId);
  await runAsync(`UPDATE Clubs SET ${setFragments.join(', ')} WHERE id = ?`, values);
  return getClubById(clubId);
}

async function incrementEventCounter(clubId, delta = 1) {
  await runAsync(`UPDATE Clubs SET eventsCount = CASE WHEN eventsCount + ? < 0 THEN 0 ELSE eventsCount + ? END WHERE id = ?`, [delta, delta, clubId]);
  return getClubById(clubId);
}

async function incrementMembers(clubId, delta = 1) {
  await runAsync(`UPDATE Clubs SET members = CASE WHEN members + ? < 0 THEN 0 ELSE members + ? END WHERE id = ?`, [delta, delta, clubId]);
  return getClubById(clubId);
}

module.exports = {
  getClubs,
  getClubById,
  getClubByAdminId,
  getClubByEmail,
  updateClub,
  incrementEventCounter,
  incrementMembers
};

