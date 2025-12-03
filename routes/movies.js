const express = require('express');
const movieController = require('../controllers/movieController');
const bookingController = require('../controllers/bookingController');
const { ensureAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/:id', movieController.getMovieDetail);
router.get('/:id/book', ensureAuth, movieController.getBookingPage);
router.post('/:id/book', ensureAuth, bookingController.postBooking);

module.exports = router;

