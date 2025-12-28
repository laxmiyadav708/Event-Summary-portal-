const { runAsync, getAsync } = require('../database');

function deserializeUser(row) {
  if (!row) return null;
  return {
    ...row,
    registeredEvents: row.registeredEvents ? JSON.parse(row.registeredEvents) : [],
    likedEvents: row.likedEvents ? JSON.parse(row.likedEvents) : [],
    appliedClubs: row.appliedClubs ? JSON.parse(row.appliedClubs) : []
  };
}

async function createUser({ name, email, password, rollNumber }) {
  const result = await runAsync(
    `INSERT INTO Users (name, email, password, rollNumber, registeredEvents, likedEvents, appliedClubs)
     VALUES (?, ?, ?, ?, '[]', '[]', '[]')`,
    [name, email, password, rollNumber]
  );
  return getUserById(result.lastID);
}

async function getUserByEmail(email) {
  const row = await getAsync(
    `SELECT id, name, email, password, rollNumber, registeredEvents, likedEvents, appliedClubs
     FROM Users
     WHERE lower(email) = lower(?)
     LIMIT 1`,
    [email]
  );
  return deserializeUser(row);
}

async function getUserById(id) {
  const row = await getAsync(
    `SELECT id, name, email, password, rollNumber, registeredEvents, likedEvents, appliedClubs
     FROM Users
     WHERE id = ?`,
    [id]
  );
  return deserializeUser(row);
}

async function updateUser(userId, updates = {}) {
  const allowed = ['name', 'rollNumber'];
  const fields = [];
  const values = [];

  allowed.forEach((field) => {
    if (updates[field] !== undefined) {
      fields.push(`${field} = ?`);
      values.push(updates[field]);
    }
  });

  if (!fields.length) {
    return getUserById(userId);
  }

  values.push(userId);
  await runAsync(`UPDATE Users SET ${fields.join(', ')} WHERE id = ?`, values);
  return getUserById(userId);
}

async function updateUserCollections(userId, collections = {}) {
  const { registeredEvents, likedEvents, appliedClubs } = collections;
  const fields = [];
  const values = [];

  if (registeredEvents !== undefined) {
    fields.push('registeredEvents = ?');
    values.push(JSON.stringify(registeredEvents));
  }
  if (likedEvents !== undefined) {
    fields.push('likedEvents = ?');
    values.push(JSON.stringify(likedEvents));
  }
  if (appliedClubs !== undefined) {
    fields.push('appliedClubs = ?');
    values.push(JSON.stringify(appliedClubs));
  }

  if (!fields.length) {
    return getUserById(userId);
  }

  values.push(userId);
  await runAsync(`UPDATE Users SET ${fields.join(', ')} WHERE id = ?`, values);
  return getUserById(userId);
}

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  updateUser,
  updateUserCollections,
  deserializeUser
};

