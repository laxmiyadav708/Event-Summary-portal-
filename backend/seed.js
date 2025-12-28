require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

const { initializeDatabase } = require('./database');

initializeDatabase()
  .then(() => {
    console.log('Database seeded with static clubs.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seeding failed', err);
    process.exit(1);
  });

