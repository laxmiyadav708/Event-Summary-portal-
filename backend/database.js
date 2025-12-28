const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const DB_PATH = process.env.DB_PATH || './database.db';
const resolvedDbPath = path.resolve(__dirname, DB_PATH);
const dbDir = path.dirname(resolvedDbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(resolvedDbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database', err);
  } else {
    console.log(`SQLite database ready at ${resolvedDbPath}`);
  }
});

db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON');
});

const STATIC_CLUBS = [
  // Cultural Clubs
  {
    name: 'AIKYAM CLUB',
    adminId: 'AIKYAM001',
    email: 'aikyam.admin@gla.ac.in',
    password: 'aikyam@123',
    description: 'Promoting unity, harmony and cultural exchange through diverse activities and events.',
    members: 85,
    image: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&h=400&fit=crop',
    activities: ['Cultural Events', 'Unity Programs', 'Community Service']
  },
  {
    name: 'DRISHTI PHOTOGRAPHY CLUB',
    adminId: 'DRISHTI001',
    email: 'drishti.admin@gla.ac.in',
    password: 'drishti@123',
    description: 'Capturing moments and stories through the lens of creativity and artistic vision.',
    members: 120,
    image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=800&h=400&fit=crop',
    activities: ['Photography Workshops', 'Photo Walks', 'Exhibitions']
  },
  {
    name: 'PRATIBHA CLUB',
    adminId: 'PRATIBHA001',
    email: 'pratibha.admin@gla.ac.in',
    password: 'pratibha@123',
    description: 'Showcasing talent and nurturing creative excellence in various artistic forms.',
    members: 110,
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=400&fit=crop',
    activities: ['Talent Shows', 'Art Exhibitions', 'Creative Workshops']
  },
  {
    name: 'KALEIDOS CLUB',
    adminId: 'KALEIDOS001',
    email: 'kaleidos.admin@gla.ac.in',
    password: 'kaleidos@123',
    description: 'A vibrant spectrum of colors and creativity in cultural expressions.',
    members: 95,
    image: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800&h=400&fit=crop',
    activities: ['Art Events', 'Cultural Programs', 'Workshops']
  },
  {
    name: 'LITERARIO CLUB',
    adminId: 'LITERARIO001',
    email: 'literario.admin@gla.ac.in',
    password: 'literario@123',
    description: 'Celebrating literature, poetry, and the written word through various literary activities.',
    members: 100,
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=400&fit=crop',
    activities: ['Book Discussions', 'Poetry Sessions', 'Writing Workshops']
  },
  {
    name: 'NATRAJ DANCE CLUB',
    adminId: 'NATRAJ001',
    email: 'natraj.admin@gla.ac.in',
    password: 'natraj@123',
    description: 'Expressing emotions and stories through the art of dance in all its forms.',
    members: 150,
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&h=400&fit=crop',
    activities: ['Dance Workshops', 'Performances', 'Competitions']
  },
  {
    name: 'NINAD MUSIC CLUB',
    adminId: 'NINAD001',
    email: 'ninad.admin@gla.ac.in',
    password: 'ninad@123',
    description: 'Harmonizing melodies and rhythms to create beautiful musical experiences.',
    members: 140,
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=400&fit=crop',
    activities: ['Music Sessions', 'Concerts', 'Instrumental Training']
  },
  {
    name: 'POETRY CLUB',
    adminId: 'POETRY001',
    email: 'poetry.admin@gla.ac.in',
    password: 'poetry@123',
    description: 'A sanctuary for poets and poetry lovers to share, create and appreciate verse.',
    members: 80,
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=400&fit=crop',
    activities: ['Poetry Readings', 'Open Mic', 'Writing Circles']
  },
  {
    name: 'PRAKRITI CLUB',
    adminId: 'PRAKRITI001',
    email: 'prakriti.admin@gla.ac.in',
    password: 'prakriti@123',
    description: 'Connecting with nature and promoting environmental awareness and sustainability.',
    members: 105,
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=400&fit=crop',
    activities: ['Nature Walks', 'Environmental Campaigns', 'Tree Plantation']
  },
  {
    name: 'SAARTHI CLUB',
    adminId: 'SAARTHI001',
    email: 'saarthi.admin@gla.ac.in',
    password: 'saarthi@123',
    description: 'Guiding and mentoring students on their journey to success and excellence.',
    members: 90,
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=400&fit=crop',
    activities: ['Mentorship Programs', 'Career Guidance', 'Workshops']
  },
  {
    name: 'SATURANGLE CLUB',
    adminId: 'SATURANGLE001',
    email: 'saturangle.admin@gla.ac.in',
    password: 'saturangle@123',
    description: 'Exploring multiple dimensions of creativity and cultural expressions.',
    members: 88,
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=400&fit=crop',
    activities: ['Multi-arts Events', 'Creative Collaborations', 'Cultural Festivals']
  },
  {
    name: 'VIHITI THEATRE CLUB',
    adminId: 'VIHITI001',
    email: 'vihiti.admin@gla.ac.in',
    password: 'vihiti@123',
    description: 'Bringing stories to life through powerful theatrical performances and acting.',
    members: 125,
    image: 'https://images.unsplash.com/photo-1514306199707-a089a80bfcbe?w=800&h=400&fit=crop',
    activities: ['Drama Workshops', 'Stage Plays', 'Acting Classes']
  },
  // Sports Clubs
  {
    name: 'ATHLETICS CLUB',
    adminId: 'ATHLETICS001',
    email: 'athletics.admin@gla.ac.in',
    password: 'athletics@123',
    description: 'Promoting track and field sports, running excellence and athletic achievements.',
    members: 160,
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop',
    activities: ['Track Events', 'Field Events', 'Marathons']
  },
  {
    name: 'BADMINTON CLUB',
    adminId: 'BADMINTON001',
    email: 'badminton.admin@gla.ac.in',
    password: 'badminton@123',
    description: 'Fast-paced action and precision in the exciting sport of badminton.',
    members: 110,
    image: 'https://images.unsplash.com/photo-1622163642999-9bd9c9b0c82a?w=800&h=400&fit=crop',
    activities: ['Tournaments', 'Training Sessions', 'Matches']
  },
  {
    name: 'BASKETBALL CLUB',
    adminId: 'BASKETBALL001',
    email: 'basketball.admin@gla.ac.in',
    password: 'basketball@123',
    description: 'Dribbling, shooting and teamwork on the basketball court.',
    members: 140,
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&h=400&fit=crop',
    activities: ['Matches', 'Training', 'Inter-college Tournaments']
  },
  {
    name: 'CHESS CLUB',
    adminId: 'CHESS001',
    email: 'chess.admin@gla.ac.in',
    password: 'chess@123',
    description: 'Strategic thinking and mental mastery in the game of chess.',
    members: 95,
    image: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?w=800&h=400&fit=crop',
    activities: ['Tournaments', 'Strategy Sessions', 'Practice Games']
  },
  {
    name: 'CRICKET CLUB',
    adminId: 'CRICKET001',
    email: 'cricket.admin@gla.ac.in',
    password: 'cricket@123',
    description: 'The gentleman\'s game of cricket - bat, ball and competitive spirit.',
    members: 180,
    image: 'https://images.unsplash.com/photo-1534353356604-00c30d361b1f?w=800&h=400&fit=crop',
    activities: ['Matches', 'Net Practice', 'Tournaments']
  },
  {
    name: 'E-SPORTS CLUB',
    adminId: 'ESPORTS001',
    email: 'esports.admin@gla.ac.in',
    password: 'esports@123',
    description: 'Competitive gaming and esports tournaments for gaming enthusiasts.',
    members: 130,
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop',
    activities: ['Gaming Tournaments', 'Competitions', 'Practice Sessions']
  },
  {
    name: 'FOOTBALL CLUB',
    adminId: 'FOOTBALL001',
    email: 'football.admin@gla.ac.in',
    password: 'football@123',
    description: 'Beautiful game of football - passion, teamwork and goals.',
    members: 170,
    image: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800&h=400&fit=crop',
    activities: ['Matches', 'Training', 'Leagues']
  },
  {
    name: 'KABADDI CLUB',
    adminId: 'KABADDI001',
    email: 'kabaddi.admin@gla.ac.in',
    password: 'kabaddi@123',
    description: 'High-intensity traditional sport combining strategy, strength and agility.',
    members: 100,
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop',
    activities: ['Matches', 'Training', 'Tournaments']
  },
  {
    name: 'POWERLIFTING CLUB',
    adminId: 'POWERLIFT001',
    email: 'powerlift.admin@gla.ac.in',
    password: 'powerlift@123',
    description: 'Building strength and power through weightlifting and powerlifting training.',
    members: 75,
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=400&fit=crop',
    activities: ['Training', 'Competitions', 'Strength Building']
  },
  {
    name: 'TABLE TENNIS CLUB',
    adminId: 'TABLETENNIS001',
    email: 'tabletennis.admin@gla.ac.in',
    password: 'tabletennis@123',
    description: 'Fast reflexes and precision in the game of table tennis.',
    members: 105,
    image: 'https://images.unsplash.com/photo-1622163642999-9bd9c9b0c82a?w=800&h=400&fit=crop',
    activities: ['Matches', 'Practice', 'Tournaments']
  },
  {
    name: 'VOLLEYBALL CLUB',
    adminId: 'VOLLEYBALL001',
    email: 'volleyball.admin@gla.ac.in',
    password: 'volleyball@123',
    description: 'Spiking, serving and teamwork in the dynamic sport of volleyball.',
    members: 135,
    image: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&h=400&fit=crop',
    activities: ['Matches', 'Training', 'Competitions']
  },
  // Technical Clubs
  {
    name: 'CSED CLUB',
    adminId: 'CSED001',
    email: 'csed.admin@gla.ac.in',
    password: 'csed@123',
    description: 'Computer Science and Engineering Department club promoting tech innovation.',
    members: 200,
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=400&fit=crop',
    activities: ['Hackathons', 'Coding Contests', 'Tech Talks']
  },
  {
    name: 'AGRICULTURE CLUB',
    adminId: 'AGRICULTURE001',
    email: 'agriculture.admin@gla.ac.in',
    password: 'agriculture@123',
    description: 'Promoting agricultural knowledge, innovation and sustainable farming practices.',
    members: 115,
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&h=400&fit=crop',
    activities: ['Farm Visits', 'Workshops', 'Research Projects']
  },
  {
    name: 'SCIENCE CLUB',
    adminId: 'SCIENCE001',
    email: 'science.admin@gla.ac.in',
    password: 'science@123',
    description: 'Exploring the wonders of science through experiments, research and discovery.',
    members: 145,
    image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=400&fit=crop',
    activities: ['Experiments', 'Science Fairs', 'Research Projects']
  },
  {
    name: 'SOCIETY OF AUTOMATION',
    adminId: 'AUTOMATION001',
    email: 'automation.admin@gla.ac.in',
    password: 'automation@123',
    description: 'Advancing automation, robotics and intelligent systems technology.',
    members: 125,
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=400&fit=crop',
    activities: ['Robotics Projects', 'Automation Workshops', 'Tech Events']
  }
];

function createTables() {
  const statements = [
    `CREATE TABLE IF NOT EXISTS Clubs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      adminId TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      description TEXT,
      members INTEGER DEFAULT 0,
      image TEXT,
      activities TEXT DEFAULT '[]',
      eventsCount INTEGER DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS Events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      clubId INTEGER,
      title TEXT,
      date TEXT,
      description TEXT,
      imagePath TEXT,
      likes INTEGER DEFAULT 0,
      registered INTEGER DEFAULT 0,
      registeredUsers TEXT DEFAULT '[]',
      FOREIGN KEY (clubId) REFERENCES Clubs(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS Users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT NOT NULL,
      rollNumber TEXT UNIQUE,
      registeredEvents TEXT DEFAULT '[]',
      likedEvents TEXT DEFAULT '[]',
      appliedClubs TEXT DEFAULT '[]'
    )`,
    `CREATE TABLE IF NOT EXISTS ClubRequests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      clubId INTEGER,
      userId INTEGER,
      name TEXT,
      email TEXT,
      rollNumber TEXT,
      status TEXT DEFAULT 'pending',
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (clubId) REFERENCES Clubs(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE
    )`
  ];

  statements.forEach((sql) => {
    db.run(sql, (err) => {
      if (err) {
        console.error('Failed to run migration', err.message);
      }
    });
  });
}

function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function runCallback(err) {
      if (err) {
        return reject(err);
      }
      resolve(this);
    });
  });
}

function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        return reject(err);
      }
      resolve(row);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        return reject(err);
      }
      resolve(rows);
    });
  });
}

async function seedStaticClubs() {
  // Clear existing clubs to replace with new ones
  await runAsync('DELETE FROM Clubs');
  
  const insertSql = `
    INSERT INTO Clubs (name, adminId, email, password, description, members, image, activities, eventsCount)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  for (const club of STATIC_CLUBS) {
    const hashedPassword = await bcrypt.hash(club.password, 10);
    await runAsync(insertSql, [
      club.name,
      club.adminId,
      club.email,
      hashedPassword,
      club.description,
      club.members,
      club.image,
      JSON.stringify(club.activities),
      0
    ]);
    console.log(`Seeded club: ${club.name} (${club.adminId})`);
  }
  console.log(`Successfully seeded ${STATIC_CLUBS.length} clubs`);
}

async function initializeDatabase() {
  createTables();
  await seedStaticClubs();
}

module.exports = {
  db,
  initializeDatabase,
  STATIC_CLUBS,
  runAsync,
  getAsync,
  allAsync
};

