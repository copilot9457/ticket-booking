const Movie = require('../models/Movie');
const { generateSeatLabels } = require('../utils/seats');

exports.getFeed = async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 }).lean();
    res.render('pages/home', {
      title: 'Now Showing',
      movies,
    });
  } catch (error) {
    console.error('Error loading movies', error);
    res.status(500).render('pages/500', { title: 'Server error' });
  }
};

exports.getMovieDetail = async (req, res) => {
  const { id } = req.params;
  try {
    const movie = await Movie.findById(id).lean();
    if (!movie) {
      return res.status(404).render('pages/404', { title: 'Movie not found' });
    }
    const seatRows = generateSeatLabels();
    res.render('pages/movie-detail', {
      title: movie.title,
      movie,
      seatRows,
    });
  } catch (error) {
    console.error('Error loading movie', error);
    return res.status(500).render('pages/500', { title: 'Server error' });
  }
};

exports.getBookingPage = async (req, res) => {
  const { id } = req.params;
  try {
    const movie = await Movie.findById(id).lean();
    if (!movie) {
      return res.status(404).render('pages/404', { title: 'Movie not found' });
    }
    const seatRows = generateSeatLabels();
    res.render('pages/book', {
      title: `Book ${movie.title}`,
      movie,
      seatRows,
    });
  } catch (error) {
    console.error('Error loading booking page', error);
    return res.status(500).render('pages/500', { title: 'Server error' });
  }
};

