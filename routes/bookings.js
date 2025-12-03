const express = require('express');
const bookingController = require('../controllers/bookingController');
const { ensureAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/:id', ensureAuth, bookingController.getTicket);

module.exports = router;

