require('dotenv').config();

const connectDB = require('../config/db');
const Movie = require('../models/Movie');
const User = require('../models/User');

const DEFAULT_MOVIES = [
  {
    title: 'Interstellar',
    description:
      'A sci-fi journey through space and time as a team searches for a new home for humanity.',
    genre: 'Sci-Fi',
    duration: '2h 49m',
    language: 'English',
    posterUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80',
    price: 250,
  },
  {
    title: 'Inception',
    description:
      'A skilled thief enters dreams to steal secrets, then faces his toughest mission: planting an idea.',
    genre: 'Thriller',
    duration: '2h 28m',
    language: 'English',
    posterUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=80',
    price: 220,
  },
  {
    title: 'Dune: Part Two',
    description:
      'Paul Atreides unites with the Fremen to seek justice and reclaim control over Arrakis.',
    genre: 'Adventure',
    duration: '2h 46m',
    language: 'English',
    posterUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=900&q=80',
    price: 280,
  },
];

async function ensureAdminUser() {
  const email = (process.env.SEED_ADMIN_EMAIL || process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .find(Boolean);

  if (!email) {
    console.log('Skipping admin seed: no SEED_ADMIN_EMAIL or ADMIN_EMAILS configured.');
    return null;
  }

  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  const name = process.env.SEED_ADMIN_NAME || 'Admin';

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({
      name,
      email,
      password,
      isAdmin: true,
    });
    console.log(`Created admin user: ${email}`);
  } else if (!admin.isAdmin) {
    admin.isAdmin = true;
    await admin.save();
    console.log(`Updated existing user as admin: ${email}`);
  } else {
    console.log(`Admin user already exists: ${email}`);
  }

  return admin._id;
}

async function seedMovies(adminId) {
  const existingCount = await Movie.countDocuments();
  if (existingCount > 0) {
    console.log(`Skipping movie seed: ${existingCount} movies already exist.`);
    return;
  }

  const movies = DEFAULT_MOVIES.map((movie) => ({
    ...movie,
    createdBy: adminId || undefined,
  }));

  await Movie.insertMany(movies);
  console.log(`Seeded ${movies.length} movies.`);
}

async function run() {
  try {
    await connectDB();
    const adminId = await ensureAdminUser();
    await seedMovies(adminId);
    console.log('Database initialization completed.');
    process.exit(0);
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

run();
