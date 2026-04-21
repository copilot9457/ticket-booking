const Movie = require('../models/Movie');
const Booking = require('../models/Booking');
const User = require('../models/User');

exports.getDashboard = async (req, res) => {
  try {
    const [movies, totalUsers, totalBookings, totalRevenue, recentBookings] = await Promise.all([
      Movie.find().sort({ createdAt: -1 }).lean(),
      User.countDocuments(),
      Booking.countDocuments(),
      Booking.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: '$totalPrice' },
          },
        },
      ]),
      Booking.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('movie', 'title')
        .populate('user', 'name email')
        .lean(),
    ]);

    res.render('pages/admin', {
      title: 'Admin Dashboard',
      movies,
      metrics: {
        totalUsers,
        totalBookings,
        totalMovies: movies.length,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      recentBookings,
    });
  } catch (error) {
    console.error('Admin dashboard error', error);
    res.status(500).render('pages/500', { title: 'Server error' });
  }
};

exports.postMovie = async (req, res) => {
  const { title, description, genre, duration, language, releaseDate, posterUrl, price } = req.body;

  try {
    await Movie.create({
      title,
      description,
      genre,
      duration,
      language,
      releaseDate: releaseDate || undefined,
      posterUrl,
      price: Number(price),
      createdBy: req.session.user.id,
    });
    req.session.flash = { success: 'Movie added successfully.' };
    return res.redirect('/admin');
  } catch (error) {
    console.error('Movie creation error', error);
    req.session.flash = { error: 'Unable to add movie. Please check the details.' };
    return res.redirect('/admin');
  }
};

exports.getEditMovie = async (req, res) => {
  const { id } = req.params;
  try {
    const movie = await Movie.findById(id).lean();
    if (!movie) {
      req.session.flash = { error: 'Movie not found.' };
      return res.redirect('/admin');
    }
    res.render('pages/admin-edit', {
      title: 'Edit Movie',
      movie,
    });
  } catch (error) {
    console.error('Movie fetch error', error);
    req.session.flash = { error: 'Unable to load movie.' };
    return res.redirect('/admin');
  }
};

exports.putMovie = async (req, res) => {
  const { id } = req.params;
  const { title, description, genre, duration, language, releaseDate, posterUrl, price } = req.body;

  try {
    const movie = await Movie.findById(id);
    if (!movie) {
      req.session.flash = { error: 'Movie not found.' };
      return res.redirect('/admin');
    }

    movie.title = title;
    movie.description = description;
    movie.genre = genre;
    movie.duration = duration;
    movie.language = language;
    movie.releaseDate = releaseDate || undefined;
    movie.posterUrl = posterUrl;
    movie.price = Number(price);

    await movie.save();
    req.session.flash = { success: 'Movie updated successfully.' };
    return res.redirect('/admin');
  } catch (error) {
    console.error('Movie update error', error);
    req.session.flash = { error: 'Unable to update movie. Please check the details.' };
    return res.redirect(`/admin/movies/${id}/edit`);
  }
};

exports.deleteMovie = async (req, res) => {
  const { id } = req.params;
  try {
    const movie = await Movie.findById(id);
    if (!movie) {
      req.session.flash = { error: 'Movie not found.' };
      return res.redirect('/admin');
    }

    await Movie.findByIdAndDelete(id);
    req.session.flash = { success: 'Movie deleted successfully.' };
    return res.redirect('/admin');
  } catch (error) {
    console.error('Movie deletion error', error);
    req.session.flash = { error: 'Unable to delete movie.' };
    return res.redirect('/admin');
  }
};

