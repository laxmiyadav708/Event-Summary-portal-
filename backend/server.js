require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const { initializeDatabase } = require('./database');

const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const publicRoutes = require('./routes/public');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api', publicRoutes);

app.get('/', (_, res) => {
  res.json({ status: 'Club Management API running' });
});

app.use((err, req, res, next) => {
  if (!err) {
    return next();
  }
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message });
  }
  console.error('Unhandled error', err);
  return res.status(500).json({ message: 'Server error' });
});

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database', err);
    process.exit(1);
  });

