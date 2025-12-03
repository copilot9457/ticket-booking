const Booking = require('../models/Booking');
const User = require('../models/User');

exports.getProfile = async (req, res) => {
  try {
    const userPromise = User.findById(req.session.user.id).lean();
    const bookingsPromise = Booking.find({ user: req.session.user.id })
      .populate('movie')
      .sort({ createdAt: -1 })
      .lean();

    const [user, bookings] = await Promise.all([userPromise, bookingsPromise]);

    res.render('pages/profile', {
      title: 'Your Profile',
      user,
      bookings,
    });
  } catch (error) {
    console.error('Profile error', error);
    res.status(500).render('pages/500', { title: 'Server error' });
  }
};

