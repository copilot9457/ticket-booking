const express = require('express');
const profileController = require('../controllers/profileController');
const { ensureAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', ensureAuth, profileController.getProfile);

module.exports = router;

