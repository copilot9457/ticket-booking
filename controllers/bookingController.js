const crypto = require('crypto');
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const User = require('../models/User');
const { generateSeatLabels } = require('../utils/seats');

const createTicketCode = () => {
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TKT-${Date.now().toString().slice(-6)}-${random}`;
};

exports.postBooking = async (req, res) => {
  const { id: movieId } = req.params;
  const { seats = [], quantity } = req.body;

  const seatSelection = Array.isArray(seats) ? seats : [seats].filter(Boolean);
  const ticketCount = Number(quantity);

  if (!ticketCount || seatSelection.length !== ticketCount) {
    req.session.flash = { error: 'Seat selection does not match number of tickets.' };
    return res.redirect(`/movies/${movieId}/book`);
  }

  try {
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).render('pages/404', { title: 'Movie not found' });
    }

    if (!movie.isSeatAvailable(seatSelection)) {
      req.session.flash = { error: 'One or more seats have already been booked.' };
      return res.redirect(`/movies/${movieId}/book`);
    }

    const totalPrice = movie.price * ticketCount;
    const ticketCode = createTicketCode();

    const booking = await Booking.create({
      user: req.session.user.id,
      movie: movie._id,
      seats: seatSelection,
      quantity: ticketCount,
      totalPrice,
      ticketCode,
    });

    await movie.reserveSeats(seatSelection);

    await User.findByIdAndUpdate(
      req.session.user.id,
      {
        $push: {
          bookings: {
            booking: booking._id,
            movieTitle: movie.title,
            seats: seatSelection,
            bookedAt: booking.bookedAt,
          },
        },
      },
      { new: true }
    );

    req.session.flash = { success: 'Booking confirmed!' };
    return res.redirect(`/tickets/${booking._id}`);
  } catch (error) {
    console.error('Booking error', error);
    req.session.flash = { error: 'Unable to complete booking. Please try again.' };
    return res.redirect(`/movies/${movieId}/book`);
  }
};

exports.getTicket = async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await Booking.findById(id).populate('movie').lean();
    if (!booking) {
      return res.status(404).render('pages/404', { title: 'Ticket not found' });
    }

    if (!req.session.user || booking.user.toString() !== req.session.user.id) {
      return res.status(403).render('pages/403', { title: 'Forbidden' });
    }

    const seatRows = generateSeatLabels();
    res.render('pages/ticket', {
      title: 'Your Ticket',
      booking,
      seatRows,
    });
  } catch (error) {
    console.error('Ticket fetch error', error);
    return res.status(500).render('pages/500', { title: 'Server error' });
  }
};

