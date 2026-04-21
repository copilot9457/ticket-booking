require('dotenv').config();
const path = require('path');
const express = require('express');
const morgan = require('morgan');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const connectDB = require('./config/db');

const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const movieRoutes = require('./routes/movies');
const bookingRoutes = require('./routes/bookings');
const profileRoutes = require('./routes/profile');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_NAME = process.env.DB_NAME || 'movie_booking';

async function startServer() {
  await connectDB();

  if (process.env.NODE_ENV !== 'production') {
    app.use(morgan('dev'));
  }

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.urlencoded({ extended: true }));

  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'movie-booking-secret',
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        mongoOptions: { dbName: DB_NAME },
        collectionName: 'sessions',
      }),
      cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 1 day
      },
    })
  );

  app.use((req, res, next) => {
    const { flash } = req.session;
    res.locals.currentUser = req.session.user || null;
    res.locals.flashMessages = flash;
    delete req.session.flash;
    next();
  });

  app.use('/', indexRoutes);
  app.use('/', authRoutes);
  app.use('/movies', movieRoutes);
  app.use('/tickets', bookingRoutes);
  app.use('/profile', profileRoutes);
  app.use('/admin', adminRoutes);

  app.use((req, res) => {
    res.status(404).render('pages/404', { title: 'Page not found' });
  });

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});

